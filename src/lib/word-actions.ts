"use server";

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

export async function convertFromWord(formData: FormData) {
  const file = formData.get("file") as File || (formData.getAll("files")[0] as File);
  if (!file) return { success: false, error: "Upload a Word file." };

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await mammoth.extractRawText({ buffer: buffer });

    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-extracted.txt`);
    await fs.writeFile(outputPath, result.value);
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Word conversion failed." };
  }
}