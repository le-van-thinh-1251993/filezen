/**
 * Helper function to extract text from image using OCR.space API
 * Can be used as fallback when pdf2json fails (for scanned PDFs)
 */

export interface OCRSpaceResult {
  success: boolean;
  text: string;
  error?: string;
}

/**
 * Extract text from image file using OCR.space (client-side)
 */
export async function extractTextWithOCRspace(
  file: File,
  language: string = "vie"
): Promise<OCRSpaceResult> {
  try {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('language', language);

    const response = await fetch('/api/tools/image/ocr-space', {
      method: 'POST',
      body: formData,
    });

    const data = await response.json();

    if (!data.success) {
      return {
        success: false,
        text: '',
        error: data.error || 'OCR.space extraction failed',
      };
    }

    return {
      success: true,
      text: data.text || '',
    };
  } catch (error) {
    console.error('OCR.space helper error:', error);
    return {
      success: false,
      text: '',
      error: error instanceof Error ? error.message : 'OCR.space extraction failed',
    };
  }
}

/**
 * Extract text from image buffer using OCR.space (server-side)
 * Useful for server-side operations
 */
export async function extractTextFromImageBuffer(
  imageBuffer: Buffer,
  mimeType: string,
  language?: string
): Promise<OCRSpaceResult> {
  try {
    const OCR_SPACE_API_URL = "https://api.ocr.space/parse/image";
    const OCR_SPACE_API_KEY = process.env.OCR_SPACE_API_KEY || "K88154587388957";
    
    const base64 = imageBuffer.toString('base64');
    const base64Data = `data:${mimeType};base64,${base64}`;
    
    const ocrFormData = new FormData();
    ocrFormData.append('apikey', OCR_SPACE_API_KEY);
    ocrFormData.append('base64Image', base64Data);
    // Only add language if provided, otherwise auto-detect
    if (language && language.trim()) {
      ocrFormData.append('language', language);
    }
    ocrFormData.append('isOverlayRequired', 'false');
    ocrFormData.append('detectOrientation', 'true');
    ocrFormData.append('scale', 'true');
    ocrFormData.append('OCREngine', '2');
    
    const response = await fetch(OCR_SPACE_API_URL, {
      method: 'POST',
      body: ocrFormData,
    });
    
    if (!response.ok) {
      return {
        success: false,
        text: '',
        error: `OCR service error: ${response.statusText}`,
      };
    }
    
    const data = await response.json();
    
    if (data.IsErroredOnProcessing) {
      return {
        success: false,
        text: '',
        error: data.ErrorMessage?.[0] || "OCR processing failed",
      };
    }
    
    if (!data.ParsedResults || data.ParsedResults.length === 0) {
      return {
        success: false,
        text: '',
        error: "No text found in image",
      };
    }
    
    const extractedText = data.ParsedResults[0].ParsedText || "";
    
    if (!extractedText.trim()) {
      return {
        success: false,
        text: '',
        error: "No text could be extracted from image",
      };
    }
    
    return {
      success: true,
      text: extractedText,
    };
  } catch (error) {
    console.error('OCR.space buffer extraction error:', error);
    return {
      success: false,
      text: '',
      error: error instanceof Error ? error.message : 'OCR.space extraction failed',
    };
  }
}

/**
 * Map language codes from Tesseract format to OCR.space format
 */
export function mapLanguageToOCRSpace(tesseractLang: string): string {
  const languageMap: Record<string, string> = {
    'eng': 'eng',
    'vie': 'vie',
    'chi_sim': 'chi_sim',
    'chi_tra': 'chi_tra',
    'jpn': 'jpn',
    'kor': 'kor',
    'fra': 'fre',
    'deu': 'ger',
    'spa': 'spa',
    'por': 'por',
    'rus': 'rus',
    'ara': 'ara',
    'tha': 'tha',
  };

  return languageMap[tesseractLang] || 'eng';
}

