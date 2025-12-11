"use server";

import { ActionState } from "@/types/actions";
import { PDFDocument } from "pdf-lib";
import { Document, Paragraph, TextRun, Packer } from "docx";
import path from "path";
import { promises as fs } from "fs";
import { v4 as uuidv4 } from "uuid";

const TEMP_DIR = path.join(process.cwd(), "temp");

async function ensureTempDir() {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
}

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
      } catch (error) {
        reject(error);
      }
    });
    
    pdfParser.parseBuffer(pdfBuffer);
  });
}

/**
 * Convert PDF to Word (.docx)
 */
export async function pdfToWordAction(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  await ensureTempDir();

  try {
    const file = formData.get("files") as File | null;
    
    if (!file) {
      return { success: false, error: "No file uploaded." };
    }

    if (file.type !== "application/pdf") {
      return { success: false, error: "Please upload a PDF file." };
    }

    // Read PDF file
    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    
    // Validate PDF
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pageCount = pdfDoc.getPageCount();
    
    if (pageCount === 0) {
      return { success: false, error: "PDF has no pages." };
    }

    // Extract text from each page
    const pageTexts = await extractTextFromPdf(pdfBuffer);
    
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
                new Paragraph({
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
                  new Paragraph({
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
    
    // Save to temp directory
    const fileName = `${uuidv4()}.docx`;
    const filePath = path.join(TEMP_DIR, fileName);
    await fs.writeFile(filePath, buffer);

    // Convert to base64 data URI for download
    const base64 = buffer.toString("base64");
    const dataUri = `data:application/vnd.openxmlformats-officedocument.wordprocessingml.document;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: file.name.replace(/\.pdf$/i, ".docx"),
    };
  } catch (error) {
    console.error("PDF to Word conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert PDF to Word.",
    };
  }
}
