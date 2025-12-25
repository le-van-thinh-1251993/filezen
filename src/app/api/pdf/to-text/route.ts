async function extractTextFromPdf(pdfBuffer: Buffer): Promise<string[]> {
  const PDFParser = (await import("pdf2json")).default;
  
  return new Promise((resolve, reject) => {
    const pdfParser = new PDFParser();
    
    pdfParser.on("pdfParser_dataError", (errData: any) => {
      reject(new Error(errData.parserError));
    });
    
    pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
      try {
        const pages: string[] = [];
        
        if (pdfData.Pages && Array.isArray(pdfData.Pages)) {
          for (const page of pdfData.Pages) {
            let pageText = "";
            
            if (page.Texts && Array.isArray(page.Texts)) {
              for (const text of page.Texts) {
                if (text.R && Array.isArray(text.R)) {
                  for (const run of text.R) {
                    if (run.T) {
                      pageText += decodeURIComponent(run.T) + " ";
                    }
                  }
                }
              }
            }
            
            pages.push(pageText.trim());
          }
        }
        
        resolve(pages);
      } catch (err) {
        reject(err);
      }
    });
    
    pdfParser.parseBuffer(pdfBuffer);
  });
}

/**
 * Extract text from PDF using OCR.space as fallback
 * Converts PDF to image first, then uses OCR.space
 */
async function extractTextFromPdfWithOCRspace(pdfBuffer: Buffer): Promise<string[]> {
  try {
    // Convert PDF to image using pdf2image
    // @ts-expect-error - No type definitions available
    const { pdf2image } = await import("@pardnchiu/pdf2image");
    const fs = await import("fs/promises");
    const path = await import("path");
    const os = await import("os");
    const { v4: uuidv4 } = await import("uuid");
    
    // Use /tmp on Railway/Vercel (ephemeral storage), fallback to process.cwd()/temp for local
    const TEMP_DIR = process.env.RAILWAY_ENVIRONMENT || process.env.VERCEL 
      ? path.join(os.tmpdir(), "ocr-temp")
      : path.join(process.cwd(), "temp");
    
    await fs.mkdir(TEMP_DIR, { recursive: true });
    
    const tempPdfPath = path.join(TEMP_DIR, `temp_${uuidv4()}.pdf`);
    await fs.writeFile(tempPdfPath, pdfBuffer);
    
    try {
      const converter = new pdf2image({
        filename: "page",
        file: [tempPdfPath],
        scale: 2.0,
        type: "png",
      });
      
      const images = await converter.convert();
      const pageTexts: string[] = [];
      
      // Extract text from each page using OCR.space
      const OCR_SPACE_API_URL = "https://api.ocr.space/parse/image";
      const OCR_SPACE_API_KEY = process.env.OCR_SPACE_API_KEY || "K88154587388957";
      
      for (const imageDataUrl of images) {
        try {
          const base64Data = imageDataUrl.split(",")[1];
          const base64Image = `data:image/png;base64,${base64Data}`;
          
          // Call OCR.space API directly
          const ocrFormData = new FormData();
          ocrFormData.append('apikey', OCR_SPACE_API_KEY);
          ocrFormData.append('base64Image', base64Image);
          // Don't specify language - let OCR.space auto-detect
          ocrFormData.append('isOverlayRequired', 'false');
          ocrFormData.append('detectOrientation', 'true');
          ocrFormData.append('scale', 'true');
          ocrFormData.append('OCREngine', '2');
          
          const response = await fetch(OCR_SPACE_API_URL, {
            method: 'POST',
            body: ocrFormData,
          });
          
          if (response.ok) {
            const data = await response.json();
            if (!data.IsErroredOnProcessing && data.ParsedResults && data.ParsedResults.length > 0) {
              const text = data.ParsedResults[0].ParsedText || "";
              pageTexts.push(text.trim());
            } else {
              pageTexts.push(""); // Empty if OCR fails
            }
          } else {
            pageTexts.push(""); // Empty if API call fails
          }
        } catch (pageError) {
          console.error("OCR.space page extraction error:", pageError);
          pageTexts.push(""); // Empty if page OCR fails
        }
      }
      
      await fs.unlink(tempPdfPath).catch(() => {});
      return pageTexts;
    } catch (error) {
      await fs.unlink(tempPdfPath).catch(() => {});
      throw error;
    }
  } catch (error) {
    console.error("OCR.space fallback error:", error);
    throw error;
  }
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") || formData.get("files");
    
    if (!(file instanceof File)) {
      return Response.json(
        { success: false, error: "No file uploaded." },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return Response.json(
        { success: false, error: "Please upload a PDF file." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    
    // Try pdf2json first (fast, works for text-based PDF)
    let pageTexts: string[] = [];
    let fullText = "";
    
    try {
      pageTexts = await extractTextFromPdf(pdfBuffer);
      fullText = pageTexts.join('\n');
    } catch (error) {
      console.error("pdf2json extraction failed:", error);
    }
    
    // If pdf2json fails or returns no text, try OCR.space (for scanned PDF)
    if (!fullText.trim()) {
      try {
        console.log("Attempting OCR.space fallback for scanned PDF...");
        pageTexts = await extractTextFromPdfWithOCRspace(pdfBuffer);
        fullText = pageTexts.join('\n');
      } catch (ocrError) {
        console.error("OCR.space fallback also failed:", ocrError);
        return Response.json(
          { success: false, error: "Could not extract text from PDF. The file might be encrypted or contain only images." },
          { status: 400 }
        );
      }
    }
    
    if (!fullText.trim()) {
      return Response.json(
        { success: false, error: "Could not extract text from PDF." },
        { status: 400 }
      );
    }

    // Return text as both result (for preview) and downloadUrl (for download)
    const base64 = Buffer.from(fullText).toString("base64");
    const dataUri = `data:text/plain;base64,${base64}`;
    
    return Response.json({
      success: true,
      text: fullText,
      result: fullText,
      downloadUrl: dataUri,
      newFileName: "converted.txt"
    });
  } catch (error) {
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to convert PDF to Text." },
      { status: 500 }
    );
  }
}







