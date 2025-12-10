"use server";

import { type ActionResult } from "@/lib/types"; // Sửa đường dẫn import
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

export async function convertFromWord(
  formData: FormData
): Promise<ActionResult> {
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

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await mammoth.extractRawText({ buffer: buffer });

    await ensureTempDir();

    const originalFileName = path.parse(file.name).name;
    const newFileName = `${uuidv4()}-${originalFileName}.txt`;
    const outputPath = path.join(TEMP_DIR, newFileName);

    await fs.writeFile(outputPath, result.value);
    return {
      success: true,
      downloadUrl: createDownloadUrl(outputPath),
      newFileName: newFileName,
      text: result.value, // Add extracted text for preview
    };
  } catch (e) {
    const errorMessage =
      e instanceof Error
        ? e.message
        : "An unknown error occurred during conversion.";
    console.error("Word conversion failed:", errorMessage);
    return {
      success: false,
      error: "Word conversion failed.",
      downloadUrl: null,
      newFileName: null,
    };
  }
}