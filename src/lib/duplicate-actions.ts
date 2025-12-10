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

  if (fileType !== "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
    return {
      success: false,
      error: "Only Word (.docx) files are supported.",
      downloadUrl: null,
      newFileName: null,
    };
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await mammoth.extractRawText({ buffer });
    const fullText = result.value;

    // Split into lines and process
    const lines = fullText.split('\n').map(line => line.trim()).filter(line => line.length > 0);
    
    // Find duplicates - group by exact text match
    const lineMap = new Map<string, number[]>();
    
    lines.forEach((line, index) => {
      const lineNumber = index + 1;
      if (lineMap.has(line)) {
        lineMap.get(line)!.push(lineNumber);
      } else {
        lineMap.set(line, [lineNumber]);
      }
    });

    // Filter only duplicates (appears more than once)
    const duplicates: DuplicateInfo[] = [];
    lineMap.forEach((lineNumbers, text) => {
      if (lineNumbers.length > 1) {
        duplicates.push({
          text,
          lines: lineNumbers,
          count: lineNumbers.length,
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
