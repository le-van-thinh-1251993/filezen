"use server";

import { type ActionResult } from "@/lib/types";
import { promises as fs } from "fs";
import path from "path";
import mammoth from "mammoth";
import { v4 as uuidv4 } from "uuid";
import * as XLSX from "xlsx";
import PDFParser from "pdf2json";

const TEMP_DIR = path.join(process.cwd(), "temp");

async function ensureTempDir() {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
}

function createDownloadUrl(filePath: string): string {
  const fileName = path.basename(filePath);
  return `/api/download/${fileName}`;
}

export async function convertFromWord(
  formData: FormData
): Promise<ActionResult> {
  const fileValue = formData.get("file") ?? formData.getAll("files")[0];

  if (!(fileValue instanceof File)) {
    return {
      success: false,
      error: "Please upload a document file.",
      downloadUrl: null,
      newFileName: null,
    };
  }

  const file = fileValue;
  const fileType = file.type;

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    let extractedText = "";

    // Handle Word files
    if (fileType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value;
    }
    // Handle PDF files
    else if (fileType === "application/pdf") {
      extractedText = await new Promise((resolve, reject) => {
        const pdfParser = new PDFParser();
        
        pdfParser.on("pdfParser_dataError", (errData: any) => {
          reject(new Error(errData.parserError));
        });
        
        pdfParser.on("pdfParser_dataReady", () => {
          try {
            const textContent = pdfParser.getRawTextContent();
            resolve(textContent || "No text found in PDF");
          } catch (err) {
            reject(err);
          }
        });
        
        pdfParser.parseBuffer(buffer);
      });
    }
    // Handle Excel files
    else if (
      fileType === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
      fileType === "application/vnd.ms-excel"
    ) {
      const workbook = XLSX.read(buffer, { type: "buffer" });
      const sheets: string[] = [];
      
      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const sheetText = XLSX.utils.sheet_to_txt(worksheet);
        sheets.push(`Sheet: ${sheetName}\n${sheetText}`);
      });
      
      extractedText = sheets.join("\n\n" + "=".repeat(50) + "\n\n");
    }
    // Handle text files
    else if (fileType === "text/plain") {
      extractedText = buffer.toString("utf-8");
    }
    else {
      return {
        success: false,
        error: "Unsupported file type. Please upload Word (.docx), PDF, Excel (.xlsx, .xls), or Text (.txt) files.",
        downloadUrl: null,
        newFileName: null,
      };
    }

    await ensureTempDir();
    
    // Sanitize filename: remove/replace problematic characters but keep it readable
    const originalFileName = path.parse(file.name).name;
    const sanitizedFileName = originalFileName
      .replace(/[<>:"/\\|?*]/g, '_') // Replace invalid filename characters
      .replace(/\s+/g, '_') // Replace spaces with underscores
      .substring(0, 50); // Limit length to avoid long filenames
    const baseFileName = sanitizedFileName || 'converted';
    const newFileName = `${baseFileName}.txt`;
    
    // Check text length - if too long, use file system instead of data URI
    // Data URIs have browser limits (typically 2MB or 32KB depending on browser)
    const MAX_DATA_URI_LENGTH = 1000000; // ~1MB base64 encoded (safe limit)
    const textLength = Buffer.byteLength(extractedText, "utf-8");
    const estimatedBase64Length = Math.ceil(textLength * 4 / 3);
    
    if (estimatedBase64Length > MAX_DATA_URI_LENGTH) {
      // Text is too long for data URI - save to file and return download URL
      const fileId = uuidv4();
      // Ensure filename only contains safe characters for download route
      // Download route expects: /^[a-zA-Z0-9._-]+\.(pdf|txt|docx|csv|png|jpg|jpeg|webp)$/i
      const safeBaseName = baseFileName.replace(/[^a-zA-Z0-9._-]/g, '_').substring(0, 50);
      const safeFileName = `${fileId}-${safeBaseName}.txt`;
      const filePath = path.join(TEMP_DIR, safeFileName);
      
      await fs.writeFile(filePath, extractedText, "utf-8");
      
      return {
        success: true,
        downloadUrl: createDownloadUrl(safeFileName),
        newFileName: newFileName,
        fileName: newFileName,
        text: extractedText,
      };
    } else {
      // Text is short enough - use data URI for immediate download
      const base64 = Buffer.from(extractedText, "utf-8").toString("base64");
      const dataUri = `data:text/plain;charset=utf-8;base64,${base64}`;
      
      return {
        success: true,
        downloadUrl: dataUri,
        newFileName: newFileName,
        fileName: newFileName,
        text: extractedText,
      };
    }
  } catch (e) {
    const errorMessage =
      e instanceof Error
        ? e.message
        : "An unknown error occurred during conversion.";
    console.error("Document conversion failed:", errorMessage);
    return {
      success: false,
      error: "Document conversion failed.",
      downloadUrl: null,
      newFileName: null,
    };
  }
}