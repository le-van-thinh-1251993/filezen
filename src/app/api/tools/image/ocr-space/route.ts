import { NextRequest, NextResponse } from "next/server";

const OCR_SPACE_API_URL = "https://api.ocr.space/parse/image";
const OCR_SPACE_API_KEY = process.env.OCR_SPACE_API_KEY || "K88154587388957"; // Default API key

export const runtime = 'nodejs';
export const maxDuration = 60; // OCR có thể mất thời gian

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    // Don't require language - OCR.space will auto-detect if not provided
    const language = formData.get("language") as string | null;
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/bmp", "image/tiff", "application/pdf"];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Invalid file type. Supported: JPG, PNG, GIF, BMP, TIFF, PDF" },
        { status: 400 }
      );
    }

    // Validate file size (1MB limit for free tier)
    const maxSize = 1 * 1024 * 1024; // 1MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { success: false, error: "File size exceeds 1MB limit (free tier)" },
        { status: 400 }
      );
    }

    // Convert file to base64
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString('base64');
    const base64Data = `data:${file.type};base64,${base64}`;

    // Prepare request to OCR.space
    const ocrFormData = new FormData();
    ocrFormData.append('apikey', OCR_SPACE_API_KEY);
    ocrFormData.append('base64Image', base64Data);
    // Only add language if provided, otherwise OCR.space will auto-detect
    if (language && language.trim()) {
      ocrFormData.append('language', language);
    }
    ocrFormData.append('isOverlayRequired', 'false');
    ocrFormData.append('detectOrientation', 'true');
    ocrFormData.append('scale', 'true');
    ocrFormData.append('OCREngine', '2'); // Engine 2 = Best accuracy

    // Call OCR.space API
    const response = await fetch(OCR_SPACE_API_URL, {
      method: 'POST',
      body: ocrFormData,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OCR.space API error:", errorText);
      return NextResponse.json(
        { success: false, error: `OCR service error: ${response.statusText}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Check for errors in response
    if (data.IsErroredOnProcessing) {
      return NextResponse.json(
        { 
          success: false, 
          error: data.ErrorMessage?.[0] || "OCR processing failed" 
        },
        { status: 500 }
      );
    }

    // Extract text from response
    if (!data.ParsedResults || data.ParsedResults.length === 0) {
      return NextResponse.json(
        { success: false, error: "No text found in image" },
        { status: 400 }
      );
    }

    const extractedText = data.ParsedResults[0].ParsedText || "";

    if (!extractedText.trim()) {
      return NextResponse.json(
        { success: false, error: "No text could be extracted from image" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      text: extractedText,
      // Additional info from OCR.space
      confidence: data.ParsedResults[0].TextOverlay?.has_overlay ? "High" : "Medium",
      processingTime: data.ProcessingTimeInMilliseconds,
    });

  } catch (error) {
    console.error("OCR.space integration error:", error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : "OCR failed" 
      },
      { status: 500 }
    );
  }
}

