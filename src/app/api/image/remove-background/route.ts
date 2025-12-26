import { NextRequest, NextResponse } from "next/server";
import FormDataNode from "form-data";
import { v4 as uuidv4 } from "uuid";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/role-guard";
import { createPresignedUpload } from "@/lib/storage";
import { logAudit } from "@/lib/audit";
import { withLogging } from "@/lib/middleware";

export const maxDuration = 120; // Replicate API can take up to 120 seconds (60 attempts x 2 seconds)

/**
 * Remove background using Remove.bg API
 */
async function removeBackgroundWithRemoveBg(imageBuffer: Buffer): Promise<{ success: boolean; image?: string; error?: string }> {
  const REMOVE_BG_API_KEY = process.env.REMOVE_BG_API_KEY?.trim();
  
  console.log('[Remove Background] Remove.bg API check:', {
    hasKey: !!REMOVE_BG_API_KEY,
    keyLength: REMOVE_BG_API_KEY?.length || 0,
    keyPrefix: REMOVE_BG_API_KEY?.substring(0, 5) || 'none',
  });
  
  if (!REMOVE_BG_API_KEY || REMOVE_BG_API_KEY.length === 0) {
    console.warn('[Remove Background] REMOVE_BG_API_KEY is missing or empty');
    return { 
      success: false, 
      error: "Remove.bg API not configured"
    };
  }

  try {
    // Remove.bg API requires multipart/form-data with image file
    // Use form-data package - convert stream to buffer for fetch
    const formData = new FormDataNode();
    formData.append('image_file', imageBuffer, {
      filename: 'image.png',
      contentType: 'image/png',
    });
    formData.append('size', 'auto');

    // Get headers from form-data (includes Content-Type with boundary)
    const headers: Record<string, string> = {
      'X-Api-Key': REMOVE_BG_API_KEY,
      ...formData.getHeaders(),
    };

    // Convert FormData stream to buffer
    // form-data is a readable stream, collect all chunks
    const chunks: Buffer[] = [];
    
    // Create a promise to collect all stream data
    const formDataBuffer = await new Promise<Buffer>((resolve, reject) => {
      formData.on('data', (chunk: Buffer) => {
        chunks.push(chunk);
      });
      
      formData.on('end', () => {
        resolve(Buffer.concat(chunks));
      });
      
      formData.on('error', (err) => {
        reject(err);
      });
      
      // Trigger the stream by calling getLength
      formData.getLength((err) => {
        if (err) {
          reject(err);
        }
        // Stream will start emitting data after getLength
      });
    });

    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: headers,
      body: formDataBuffer as any,
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      return { 
        success: false, 
        error: `Remove.bg API error: ${response.status} ${errorText}` 
      };
    }

    const resultBuffer = await response.arrayBuffer();
    const resultBase64 = Buffer.from(resultBuffer).toString('base64');
    const resultDataUrl = `data:image/png;base64,${resultBase64}`;

    return { success: true, image: resultDataUrl };
  } catch (error: any) {
    console.error('Remove.bg API error:', error);
    return { success: false, error: error.message || "Remove.bg API error" };
  }
}

/**
 * Remove background using Replicate API (primary)
 * Falls back to client-side processing if quota exceeded
 */
async function removeBackgroundWithReplicate(imageBase64: string): Promise<{ success: boolean; image?: string; error?: string; useClientSide?: boolean }> {
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN?.trim();
  
  console.log('[Remove Background] Replicate API check:', {
    hasToken: !!REPLICATE_API_TOKEN,
    tokenLength: REPLICATE_API_TOKEN?.length || 0,
    tokenPrefix: REPLICATE_API_TOKEN?.substring(0, 5) || 'none',
  });
  
  if (!REPLICATE_API_TOKEN || REPLICATE_API_TOKEN.length === 0) {
    console.warn('[Remove Background] REPLICATE_API_TOKEN is missing or empty');
    // Return a user-friendly error without throwing
    return { 
      success: false, 
      error: "Replicate API not configured", 
      useClientSide: false // Don't suggest client-side if API is not configured
    };
  }

  try {
    console.log('[Replicate API] Creating prediction...');
    // Create prediction
    const createResponse = await fetch('https://api.replicate.com/v1/predictions', {
      method: 'POST',
      headers: {
        'Authorization': `Token ${REPLICATE_API_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        version: 'fb8af171cfa1616ddcf1242c093f9c46bcada5ad4cf6f2fbe8b81b330ec5c003', // rembg model
        input: {
          // Replicate rembg model accepts data URL format
          image: imageBase64,
        },
      }),
    });

    if (!createResponse.ok) {
      const errorText = await createResponse.text().catch(() => 'Unknown error');
      console.error('[Replicate API] Create prediction failed:', createResponse.status, errorText);
      
      // Try to parse error JSON
      let errorData: any = {};
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { detail: errorText };
      }
      
      // Check if quota exceeded (402 Payment Required)
      if (createResponse.status === 402) {
        return { success: false, error: "Quota exceeded. Please upgrade your Replicate plan.", useClientSide: false };
      }
      
      // Check if unauthorized (401) - token invalid
      if (createResponse.status === 401) {
        return { success: false, error: "Replicate API token is invalid. Please check your API token.", useClientSide: false };
      }
      
      // Return detailed error
      const errorMessage = errorData.detail || errorData.error || errorText || `API error: ${createResponse.statusText}`;
      console.error('[Replicate API] Error details:', errorMessage);
      return { 
        success: false, 
        error: errorMessage,
        useClientSide: false 
      };
    }

    const prediction = await createResponse.json();
    const predictionId = prediction.id;
    console.log('[Replicate API] Prediction created:', predictionId);

    // Poll for result (max 120 seconds = 60 attempts x 2 seconds)
    const maxAttempts = 60;
    let attempts = 0;

    console.log('[Replicate API] Starting to poll for result...');
    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds

      const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
        headers: {
          'Authorization': `Token ${REPLICATE_API_TOKEN}`,
        },
      });

      if (!statusResponse.ok) {
        const errorText = await statusResponse.text().catch(() => 'Unknown error');
        console.error('[Replicate API] Status check failed:', statusResponse.status, errorText);
        return { success: false, error: "Failed to check prediction status", useClientSide: true };
      }

      const status = await statusResponse.json();
      console.log(`[Replicate API] Attempt ${attempts + 1}/${maxAttempts}, Status:`, status.status);

      if (status.status === 'succeeded') {
        // Get result image
        // Replicate rembg model returns output as a URL string or array of URLs
        let resultUrl = status.output;
        
        console.log('[Replicate API] Output type:', typeof resultUrl, 'isArray:', Array.isArray(resultUrl));
        
        // Handle case where output might be an array
        if (Array.isArray(resultUrl) && resultUrl.length > 0) {
          resultUrl = resultUrl[0];
          console.log('[Replicate API] Output is array, using first element:', resultUrl);
        }
        
        // Handle case where output might be a string URL
        if (typeof resultUrl !== 'string' || !resultUrl) {
          console.error('[Replicate API] No valid output URL in response. Output:', JSON.stringify(status.output));
          return { success: false, error: "No output from prediction", useClientSide: true };
        }

        console.log('[Replicate API] Downloading result image from:', resultUrl);
        // Download result image
        const imageResponse = await fetch(resultUrl);
        if (!imageResponse.ok) {
          console.error('[Replicate API] Failed to download image:', imageResponse.status, imageResponse.statusText);
          return { success: false, error: "Failed to download result", useClientSide: true };
        }

        const imageBuffer = await imageResponse.arrayBuffer();
        const imageBase64 = Buffer.from(imageBuffer).toString('base64');
        const resultDataUrl = `data:image/png;base64,${imageBase64}`;

        console.log('[Replicate API] Success! Image downloaded and converted to base64, size:', imageBase64.length, 'chars');
        return { success: true, image: resultDataUrl };
      }

      if (status.status === 'failed') {
        console.error('[Replicate API] Prediction failed:', status.error);
        return { success: false, error: status.error || "Prediction failed", useClientSide: true };
      }

      // Status is 'starting' or 'processing', continue polling
      attempts++;
    }

    console.error('[Replicate API] Timeout after', maxAttempts, 'attempts');
    return { success: false, error: "Prediction timeout (took too long)", useClientSide: true };
  } catch (error: any) {
    console.error('Replicate API error:', error);
    return { success: false, error: error.message || "Replicate API error", useClientSide: true };
  }
}

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    try {
      // Optional authentication - allow both authenticated and anonymous requests
      const auth = await requireSession(request);
      const userId = auth.ok ? (auth.session.userId || auth.session.user?.id) : null;

      console.log('[Remove Background API] Request received');
      const hasReplicate = !!process.env.REPLICATE_API_TOKEN;
      const hasRemoveBg = !!process.env.REMOVE_BG_API_KEY;
      console.log('[Remove Background API] Environment check:', {
        hasReplicate,
        hasRemoveBg,
        replicateLength: process.env.REPLICATE_API_TOKEN?.length || 0,
        removeBgLength: process.env.REMOVE_BG_API_KEY?.length || 0,
        replicatePrefix: process.env.REPLICATE_API_TOKEN?.substring(0, 5) || 'none',
        removeBgPrefix: process.env.REMOVE_BG_API_KEY?.substring(0, 5) || 'none',
      });
      
      const formData = await request.formData();
      const file = formData.get("file") as File | null;

      if (!file) {
        console.error('[Remove Background API] No file uploaded');
        return NextResponse.json(
          { success: false, error: "No file uploaded" },
          { status: 400 }
        );
      }

      console.log('[Remove Background API] File received:', {
        name: file.name,
        type: file.type,
        size: file.size,
      });

      // Validate file type
      const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
      if (!validTypes.includes(file.type)) {
        return NextResponse.json(
          { success: false, error: "Invalid file type. Supported: JPG, PNG, WebP" },
          { status: 400 }
        );
      }

      // Validate file size (5MB limit)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) {
        return NextResponse.json(
          { success: false, error: "File size exceeds 5MB limit" },
          { status: 400 }
        );
      }

      // Convert file to buffer and base64
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const base64 = buffer.toString('base64');
      // Replicate API expects data URL format
      const base64Data = `data:${file.type};base64,${base64}`;

      console.log('[Remove Background API] File converted to base64, size:', base64.length, 'chars');

      // Create file record in database
      const uploadKey = `uploads/${userId || "anon"}/${uuidv4()}`;
      const dbFile = await prisma.file.create({
        data: {
          userId: userId || null,
          uploadKey,
          mimeType: file.type,
          sizeBytes: BigInt(file.size),
          status: "uploaded",
        },
      });

      logger.info('File record created for remove background', { fileId: dbFile.id, uploadKey });

      // Create job record with status "processing" (since we process immediately)
      const job = await prisma.job.create({
        data: {
          userId: userId || null,
          fileId: dbFile.id,
          tool: "image-remove-background",
          paramsJson: {},
          status: "processing",
          startedAt: new Date(),
        },
      });

      logger.info('Job created for remove background', { jobId: job.id, fileId: dbFile.id });

      // Audit log
      await logAudit({
        userId: userId || null,
        action: "job.created",
        resourceId: job.id,
        metadata: { tool: "image-remove-background", fileId: dbFile.id },
      });

      // Try Replicate API first
      console.log('[Remove Background API] Trying Replicate API...');
      const result = await removeBackgroundWithReplicate(base64Data);

      if (result.success && result.image) {
        console.log('[Remove Background API] Replicate API succeeded');
        
        // Upload result image to S3
        const resultKey = `results/${job.id}/${uuidv4()}.png`;
        const { uploadUrl } = await createPresignedUpload(resultKey, "image/png");
        
        // Convert base64 to buffer and upload
        const resultBase64 = result.image.split(',')[1]; // Remove data:image/png;base64, prefix
        const resultBuffer = Buffer.from(resultBase64, 'base64');
        
        const uploadResponse = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": "image/png" },
          body: resultBuffer,
        });

        if (!uploadResponse.ok) {
          logger.warn('Failed to upload result to S3', { jobId: job.id, status: uploadResponse.status });
        }

        // Update job as success
        await prisma.job.update({
          where: { id: job.id },
          data: {
            status: "success",
            progress: 100,
            resultKey: uploadResponse.ok ? resultKey : null,
            finishedAt: new Date(),
          },
        });

        logger.info('Job completed successfully', { jobId: job.id, method: 'replicate' });

        return NextResponse.json({
          success: true,
          image: result.image,
          format: 'png',
          method: 'replicate',
          jobId: job.id,
          requestId,
        });
      }

      // If Replicate fails, try Remove.bg API as fallback
      const replicateError = result.error || '';
      console.log('[Remove Background API] Replicate API failed, trying Remove.bg API as fallback...', replicateError);
      
      const removeBgResult = await removeBackgroundWithRemoveBg(buffer);
      
      if (removeBgResult.success && removeBgResult.image) {
        console.log('[Remove Background API] Remove.bg API succeeded');
        
        // Upload result image to S3
        const resultKey = `results/${job.id}/${uuidv4()}.png`;
        const { uploadUrl } = await createPresignedUpload(resultKey, "image/png");
        
        // Convert base64 to buffer and upload
        const resultBase64 = removeBgResult.image.split(',')[1]; // Remove data:image/png;base64, prefix
        const resultBuffer = Buffer.from(resultBase64, 'base64');
        
        const uploadResponse = await fetch(uploadUrl, {
          method: "PUT",
          headers: { "Content-Type": "image/png" },
          body: resultBuffer,
        });

        if (!uploadResponse.ok) {
          logger.warn('Failed to upload result to S3', { jobId: job.id, status: uploadResponse.status });
        }

        // Update job as success
        await prisma.job.update({
          where: { id: job.id },
          data: {
            status: "success",
            progress: 100,
            resultKey: uploadResponse.ok ? resultKey : null,
            finishedAt: new Date(),
          },
        });

        logger.info('Job completed successfully', { jobId: job.id, method: 'removebg' });

        return NextResponse.json({
          success: true,
          image: removeBgResult.image,
          format: 'png',
          method: 'removebg',
          jobId: job.id,
          requestId,
        });
      }
      
      // Both APIs failed - update job as failed
      const removeBgError = removeBgResult.error || '';
      console.error('[Remove Background API] Both APIs failed');
      console.error('[Remove Background API] Replicate error:', replicateError);
      console.error('[Remove Background API] Remove.bg error:', removeBgError);
      
      // Check if both are not configured
      const replicateNotConfigured = replicateError.includes('not configured') || replicateError.includes('Replicate API not configured');
      const removeBgNotConfigured = removeBgError.includes('not configured') || removeBgError.includes('Remove.bg API not configured');
      
      let errorMessage: string;
      if (replicateNotConfigured && removeBgNotConfigured) {
        errorMessage = "Background removal service is not configured. Please configure Replicate API or Remove.bg API.";
      } else {
        // Prefer Remove.bg error if available, otherwise use Replicate error
        errorMessage = removeBgError || replicateError || "Failed to remove background. Please try again later.";
      }

      // Update job as failed
      await prisma.job.update({
        where: { id: job.id },
        data: {
          status: "failed",
          errorMessage: errorMessage,
          finishedAt: new Date(),
        },
      });

      logger.error('Job failed', { jobId: job.id, error: errorMessage });
      
      return NextResponse.json({
        success: false,
        error: errorMessage,
        useClientSide: false,
        jobId: job.id,
        requestId,
      }, { status: 200 });
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      console.error('Remove background error:', error);
      logger.error('Remove background error', { error: errorMessage, stack: error.stack });
      
      return NextResponse.json(
        { 
          success: false, 
          error: errorMessage || "Failed to remove background",
          useClientSide: false 
        },
        { status: 500 }
      );
    }
  });
}

