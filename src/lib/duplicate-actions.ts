"use server";

import { type ActionResult } from "@/lib/types";
import { promises as fs } from "fs";
import path from "path";
import mammoth from "mammoth";
import { v4 as uuidv4 } from "uuid";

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

interface DuplicateInfo {
  text: string;
  lines: number[];
  count: number;
}

export async function findDuplicates(
  formData: FormData
): Promise<ActionResult & { duplicates?: DuplicateInfo[] }> {
  const fileValue = formData.get("file") ?? formData.getAll("files")[0];

  if (!(fileValue instanceof File)) {
    return {
      success: false,
      error: "Please upload a Word file.",
      downloadUrl: null,
      newFileName: null,
    };
  }

  const file = fileValue;
  const fileType = file.type;
  const fileName = file.name.toLowerCase();

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    let fullText = "";

    // Extract text based on file type
    if (fileName.endsWith(".txt")) {
      fullText = new TextDecoder().decode(buffer);
    } else if (fileName.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      fullText = result.value;
    } else if (fileName.endsWith(".xlsx") || fileName.endsWith(".xls")) {
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(buffer, { type: "buffer" });
      const sheets = workbook.SheetNames.map(name => {
        const sheet = workbook.Sheets[name];
        const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
        return data.map(row => row.join(" ")).join("\n");
      });
      fullText = sheets.join("\n\n");
    } else if (fileName.endsWith(".pdf")) {
      try {
        const pdf2json = (await import("pdf2json")).default;
        const pdfParser = new pdf2json();
        
        fullText = await new Promise((resolve, reject) => {
          pdfParser.on("pdfParser_dataReady", (pdfData: any) => {
            const text = pdfData.Pages?.map((page: any) => 
              page.Texts?.map((t: any) => 
                decodeURIComponent(t.R?.[0]?.T || "")
              ).join(" ") || ""
            ).join("\n") || "";
            resolve(text);
          });
          
          pdfParser.on("pdfParser_dataError", (err: any) => {
            console.error("PDF parse error:", err);
            reject(err);
          });
          
          try {
            pdfParser.parseBuffer(buffer);
          } catch (parseErr) {
            console.error("PDF parseBuffer error:", parseErr);
            reject(parseErr);
          }
        });
      } catch (pdfError) {
        console.error("PDF processing error:", pdfError);
        fullText = "[PDF text extraction failed - file may be scanned image or encrypted]";
      }
    } else {
      return {
        success: false,
        error: "Unsupported file type. Please upload .txt, .docx, .xlsx, or .pdf file.",
        downloadUrl: null,
        newFileName: null,
      };
    }

    // Split into lines and process
    const lines = fullText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    // Find duplicates - normalize text before comparing
    const lineMap = new Map<string, Array<{ text: string; lineNumber: number }>>();
    
    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      
      // Normalize: remove leading numbers, special chars, lowercase for comparison
      const normalizedKey = line
        .replace(/^\d+\.\s*/, '') // Remove leading numbers like "1. "
        .replace(/[^\w\s]/g, '') // Remove special characters
        .toLowerCase()
        .trim();
      
      // Skip empty normalized lines
      if (!normalizedKey) return;
      
      if (lineMap.has(normalizedKey)) {
        lineMap.get(normalizedKey)!.push({ text: line, lineNumber });
      } else {
        lineMap.set(normalizedKey, [{ text: line, lineNumber }]);
      }
    });

    // Filter only duplicates (appears more than once)
    const duplicates: DuplicateInfo[] = [];
    lineMap.forEach((entries) => {
      if (entries.length > 1) {
        // Use the first entry's text as the display text
        const displayText = entries[0].text;
        const lineNumbers = entries.map(e => e.lineNumber);
        
        duplicates.push({
          text: displayText,
          lines: lineNumbers,
          count: entries.length,
        });
      }
    });

    // Sort by count (most duplicates first)
    duplicates.sort((a, b) => b.count - a.count);

    // Generate report
    await ensureTempDir();
    const reportLines: string[] = [];
    reportLines.push("DUPLICATE TEXT REPORT");
    reportLines.push("=".repeat(80));
    reportLines.push(`\nTotal duplicates found: ${duplicates.length}`);
    reportLines.push("\n");

    duplicates.forEach((dup, index) => {
      reportLines.push(`\n${index + 1}. Text: "${dup.text}"`);
      reportLines.push(`   Found ${dup.count} times at lines: ${dup.lines.join(", ")}`);
      reportLines.push("-".repeat(80));
    });

    if (duplicates.length === 0) {
      reportLines.push("\nNo duplicate text found in the document.");
    }

    const originalFileName = path.parse(file.name).name;
    const newFileName = `${uuidv4()}-${originalFileName}-duplicates.txt`;
    const outputPath = path.join(TEMP_DIR, newFileName);

    await fs.writeFile(outputPath, reportLines.join("\n"));

    return {
      success: true,
      downloadUrl: createDownloadUrl(outputPath),
      newFileName: newFileName,
      duplicates,
    };
  } catch (e) {
    const errorMessage =
      e instanceof Error
        ? e.message
        : "An unknown error occurred during analysis.";
    console.error("Duplicate detection failed:", errorMessage);
    return {
      success: false,
      error: "Duplicate detection failed.",
      downloadUrl: null,
      newFileName: null,
    };
  }
}
