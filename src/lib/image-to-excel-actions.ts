"use server";

import { ActionState } from "@/types/actions";
import { imageToPdfAction } from "./image-to-pdf-actions";
import { extractTextFromImageBuffer } from "./ocr-space-helper";

/**
 * Extract text from PDF using pdf2json
 */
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
 * Convert multiple images to an Excel file
 * Uses Image -> PDF -> Excel conversion pipeline for reliability
 */
export async function imageToExcelAction(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  try {
    const files = formData.getAll("files") as File[];
    
    if (!files || files.length === 0) {
      return { success: false, error: "No images uploaded." };
    }

    // Validate all files are images
    const validImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const invalidFiles = files.filter(f => !validImageTypes.includes(f.type));
    
    if (invalidFiles.length > 0) {
      return { 
        success: false, 
        error: `Invalid file type(s): ${invalidFiles.map(f => f.name).join(", ")}. Only JPG, PNG, and WebP are supported.` 
      };
    }

    // Step 1: Convert images to PDF
    const pdfResult = await imageToPdfAction(null, formData);
    
    if (!pdfResult.success || !pdfResult.downloadUrl) {
      return {
        success: false,
        error: pdfResult.error || "Failed to convert images to PDF.",
      };
    }

    // Step 2: Extract text from PDF and convert to Excel
    // Extract base64 data from data URI
    const base64Data = pdfResult.downloadUrl.split(",")[1];
    const pdfBuffer = Buffer.from(base64Data, "base64");
    
    // Extract text from PDF
    let pageTexts: string[] = [];
    let fullText = "";
    
    try {
      pageTexts = await extractTextFromPdf(pdfBuffer);
      fullText = pageTexts.join('\n');
    } catch (error) {
      console.error("pdf2json extraction failed:", error);
    }
    
    // If pdf2json fails or returns no text, try OCR.space fallback (for scanned PDF)
    if (!fullText.trim()) {
      try {
        console.log("Attempting OCR.space fallback for image extraction...");
        // Extract text from original images using OCR.space
        const ocrTexts: string[] = [];
        
        for (const file of files) {
          const imageBytes = await file.arrayBuffer();
          const imageBuffer = Buffer.from(imageBytes);
          
          const ocrResult = await extractTextFromImageBuffer(
            imageBuffer,
            file.type,
            "vie"
          );
          
          if (ocrResult.success && ocrResult.text.trim()) {
            ocrTexts.push(ocrResult.text);
          } else {
            ocrTexts.push(""); // Empty if OCR fails
          }
        }
        
        if (ocrTexts.some(text => text.trim())) {
          pageTexts = ocrTexts;
          fullText = ocrTexts.join('\n');
        }
      } catch (ocrError) {
        console.error("OCR.space fallback also failed:", ocrError);
      }
    }
    
    if (!fullText.trim()) {
      // If no text extracted (images only), create Excel with image info
      const XLSX = await import("xlsx");
      const workbook = XLSX.utils.book_new();
      
      const data: any[][] = [
        ["Image Name", "Note"],
      ];
      
      for (const file of files) {
        data.push([
          file.name,
          "Image converted to PDF (no text content)",
        ]);
      }
      
      const worksheet = XLSX.utils.aoa_to_sheet(data);
      XLSX.utils.book_append_sheet(workbook, worksheet, "Images");
      
      const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
      const base64 = Buffer.from(excelBuffer).toString("base64");
      const dataUri = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;
      
      return {
        success: true,
        downloadUrl: dataUri,
        fileName: `images_${files.length}_pages.xlsx`,
      };
    }

    // Convert text to Excel (one line per row)
    // Excel has a limit of 32767 characters per cell, so we need to split long text
    const XLSX = await import("xlsx");
    const MAX_CELL_LENGTH = 32767;
    
    const lines = fullText.split('\n').filter(line => line.trim());
    const data: any[][] = [];
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (trimmedLine.length <= MAX_CELL_LENGTH) {
        // Line fits in one cell
        data.push([trimmedLine]);
      } else {
        // Split long line into multiple cells
        let remaining = trimmedLine;
        while (remaining.length > 0) {
          const chunk = remaining.substring(0, MAX_CELL_LENGTH);
          data.push([chunk]);
          remaining = remaining.substring(MAX_CELL_LENGTH);
        }
      }
    }
    
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.aoa_to_sheet(data);
    
    // Set column width for better readability
    worksheet["!cols"] = [{ wch: 100 }];
    
    XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");
    
    const excelBuffer = XLSX.write(workbook, { type: "buffer", bookType: "xlsx" });
    const base64 = Buffer.from(excelBuffer).toString("base64");
    const dataUri = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: `images_${files.length}_pages.xlsx`,
    };
  } catch (error) {
    console.error("Image to Excel conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert images to Excel.",
    };
  }
}
