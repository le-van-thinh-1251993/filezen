"use server";

import { ActionState } from "@/types/actions";
import { imageToPdfAction } from "./image-to-pdf-actions";
import { extractTextFromImageBuffer } from "./ocr-space-helper";
import type { Paragraph } from "docx";

/**
 * Convert multiple images to a Word document
 * Uses Image -> PDF -> Word conversion pipeline for reliability
 */
export async function imageToWordAction(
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

    // Step 2: Convert PDF to Word directly using the PDF buffer
    // Extract base64 data from data URI
    const base64Data = pdfResult.downloadUrl.split(",")[1];
    const pdfBuffer = Buffer.from(base64Data, "base64");
    
    // Import required modules
    const { PDFDocument } = await import("pdf-lib");
    const { Document, Paragraph: ParagraphClass, TextRun, Packer } = await import("docx");
    
    // Validate PDF
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pageCount = pdfDoc.getPageCount();
    
    if (pageCount === 0) {
      return { success: false, error: "PDF has no pages." };
    }

    // Extract text from PDF using pdf2json
    let pageTexts: string[] = [];
    
    try {
      const PDFParser = (await import("pdf2json")).default;
      pageTexts = await new Promise<string[]>((resolve, reject) => {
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
          } catch (error) {
            reject(error);
          }
        });
        
        pdfParser.parseBuffer(pdfBuffer);
      });
    } catch (error) {
      console.error("pdf2json extraction failed:", error);
    }
    
    // If pdf2json fails or returns no text, try OCR.space fallback (for scanned PDF)
    if (pageTexts.length === 0 || pageTexts.every(text => !text.trim())) {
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
        }
      } catch (ocrError) {
        console.error("OCR.space fallback also failed:", ocrError);
      }
    }
    
    if (pageTexts.length === 0 || pageTexts.every(text => !text.trim())) {
      return { 
        success: false, 
        error: "Could not extract text from PDF. The file might contain only images or be encrypted." 
      };
    }

    // Create Word document
    const doc = new Document({
      sections: [
        {
          properties: {},
          children: pageTexts.flatMap((pageText, index) => {
            const paragraphs: Paragraph[] = [];
            
            // Add page separator (except first page)
            if (index > 0) {
              paragraphs.push(
                new ParagraphClass({
                  text: "",
                  spacing: { before: 400, after: 200 },
                })
              );
            }
            
            // Split text into paragraphs
            const lines = pageText.split(/\n+/);
            for (const line of lines) {
              if (line.trim()) {
                paragraphs.push(
                  new ParagraphClass({
                    children: [new TextRun(line.trim())],
                    spacing: { after: 100 },
                  })
                );
              }
            }
            
            return paragraphs;
          }),
        },
      ],
    });

    // Generate Word file
    const buffer = await Packer.toBuffer(doc);
    
    // Convert to base64 data URI
    const base64 = buffer.toString("base64");
    const dataUri = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${base64}`;

    // Return Word result with updated filename
    return {
      success: true,
      downloadUrl: dataUri,
      fileName: `images_${files.length}_pages.docx`,
    };
  } catch (error) {
    console.error("Image to Word conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert images to Word.",
    };
  }
}
