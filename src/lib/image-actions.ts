"use server";

import sharp from "sharp";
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

export async function resizeImage(prevState: unknown, formData: FormData) {
  const file = formData.get("file") as File;
  const width = parseInt(formData.get("width") as string);
  const height = parseInt(formData.get("height") as string);
  if (!file) return { success: false, error: "Upload an image." };

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-resized.png`);
    await sharp(buffer).resize(width, height, { fit: 'fill' }).toFile(outputPath);
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch { return { success: false, error: "Resize failed." }; }
}

export async function compressImage(prevState: unknown, formData: FormData) {
  const file = formData.get("file") as File;
  const quality = parseInt(formData.get("quality") as string) || 80;
  if (!file) return { success: false, error: "Upload an image." };

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-compressed.jpg`);
    await sharp(buffer).jpeg({ quality, mozjpeg: true }).toFile(outputPath);
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch { return { success: false, error: "Compression failed." }; }
}

export async function convertImage(prevState: unknown, formData: FormData) {
  const file = formData.get("file") as File;
  const format = formData.get("format") as string;
  if (!file) return { success: false, error: "Upload an image." };

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-converted.${format}`);
    let pipeline = sharp(buffer);
    if (format === "jpg") pipeline = pipeline.jpeg();
    else if (format === "png") pipeline = pipeline.png();
    else if (format === "webp") pipeline = pipeline.webp();
    await pipeline.toFile(outputPath);
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch { return { success: false, error: "Convert failed." }; }
}

export async function editImage(prevState: unknown, formData: FormData) {
  const file = formData.get("file") as File;
  const rotate = parseInt(formData.get("rotate") as string) || 0;
  const flip = formData.get("flip") === "on";
  const grayscale = formData.get("grayscale") === "on";
  if (!file) return { success: false, error: "Upload an image." };

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-edited.png`);
    let pipeline = sharp(buffer);
    if (rotate !== 0) pipeline = pipeline.rotate(rotate);
    if (flip) pipeline = pipeline.flop();
    if (grayscale) pipeline = pipeline.grayscale();
    await pipeline.toFile(outputPath);
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch { return { success: false, error: "Edit failed." }; }
}
