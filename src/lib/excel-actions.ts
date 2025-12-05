"use server";

import { promises as fs } from "fs";
import path from "path";
import * as XLSX from "xlsx";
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

export async function convertFromExcel(formData: FormData): Promise<any> {
  const file = formData.get("file") as File || (formData.getAll("files")[0] as File);
  if (!file) return { success: false, error: "Upload an Excel file." };

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const csv = XLSX.utils.sheet_to_csv(worksheet);

    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-converted.csv`);
    await fs.writeFile(outputPath, csv);
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Excel conversion failed." };
  }
}