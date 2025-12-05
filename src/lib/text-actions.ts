"use server";

import { promises as fs } from "fs";
import path from "path";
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

export async function beautifyJson(prevState: any, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    if (!text) return { success: false, error: "No text provided." };
    const pretty = JSON.stringify(JSON.parse(text), null, 2);
    return { success: true, result: pretty };
  } catch (e) {
    return { success: false, error: "Invalid JSON." };
  }
}

export async function handleBase64(prevState: any, formData: FormData) {
  try {
    const text = formData.get("text") as string;
    const action = formData.get("action") as "encode" | "decode";
    if (!text || !action) return { success: false, error: "Missing inputs." };
    const result = action === "encode"
      ? Buffer.from(text).toString("base64")
      : Buffer.from(text, "base64").toString("utf-8");
    return { success: true, result };
  } catch (e) {
    return { success: false, error: "Failed to process base64." };
  }
}
