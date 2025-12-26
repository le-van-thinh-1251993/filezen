import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

/**
 * Remove background using Replicate API (primary)
 * Falls back to client-side processing if quota exceeded
 */
async function removeBackgroundWithReplicate(imageBase64: string): Promise<{ success: boolean; image?: string; error?: string; useClientSide?: boolean }> {
  const REPLICATE_API_TOKEN = process.env.REPLICATE_API_TOKEN;
  
  if (!REPLICATE_API_TOKEN) {
    return { success: false, error: "Replicate API not configured", useClientSide: true };
  }

  try {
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
          image: imageBase64,
        },
      }),
    });

    if (!createResponse.ok) {
      // Check if quota exceeded (402 Payment Required)
      if (createResponse.status === 402) {
        return { success: false, error: "Quota exceeded", useClientSide: true };
      }
      const errorData = await createResponse.json().catch(() => ({}));
      return { 
        success: false, 
        error: errorData.detail || `API error: ${createResponse.statusText}`,
        useClientSide: true 
      };
    }

    const prediction = await createResponse.json();
    const predictionId = prediction.id;

    // Poll for result (max 60 seconds)
    const maxAttempts = 60;
    let attempts = 0;

    while (attempts < maxAttempts) {
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds (check less frequently)

      const statusResponse = await fetch(`https://api.replicate.com/v1/predictions/${predictionId}`, {
        headers: {
          'Authorization': `Token ${REPLICATE_API_TOKEN}`,
        },
      });

      if (!statusResponse.ok) {
        return { success: false, error: "Failed to check prediction status", useClientSide: true };
      }

      const status = await statusResponse.json();

      if (status.status === 'succeeded') {
        // Get result image
        const resultUrl = status.output;
        if (!resultUrl) {
          return { success: false, error: "No output from prediction", useClientSide: true };
        }

        // Download result image
        const imageResponse = await fetch(resultUrl);
        if (!imageResponse.ok) {
          return { success: false, error: "Failed to download result", useClientSide: true };
        }

        const imageBuffer = await imageResponse.arrayBuffer();
        const imageBase64 = Buffer.from(imageBuffer).toString('base64');
        const resultDataUrl = `data:image/png;base64,${imageBase64}`;

        return { success: true, image: resultDataUrl };
      }

      if (status.status === 'failed') {
        return { success: false, error: status.error || "Prediction failed", useClientSide: true };
      }

      attempts++;
    }

    return { success: false, error: "Prediction timeout", useClientSide: true };
  } catch (error: any) {
    console.error('Replicate API error:', error);
    return { success: false, error: error.message || "Replicate API error", useClientSide: true };
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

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

    // Convert file to base64
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const base64 = buffer.toString('base64');
    const base64Data = `data:${file.type};base64,${base64}`;

    // Try Replicate API first
    const result = await removeBackgroundWithReplicate(base64Data);

    if (result.success && result.image) {
      return NextResponse.json({
        success: true,
        image: result.image,
        format: 'png',
        method: 'replicate',
      });
    }

    // If quota exceeded or error, tell frontend to use client-side
    return NextResponse.json({
      success: false,
      error: result.error || "API processing failed",
      useClientSide: true, // Flag to trigger client-side processing
    }, { status: 200 }); // Return 200 so frontend can handle fallback
  } catch (error: any) {
    console.error('Remove background error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error.message || "Failed to remove background",
        useClientSide: true 
      },
      { status: 500 }
    );
  }
}

