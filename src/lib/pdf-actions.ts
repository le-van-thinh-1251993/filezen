"use server";

import { PDFDocument } from "pdf-lib";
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

// Helper function (not exported to avoid server action issues)
function parsePageRanges(rangeStr: string, totalPages: number): number[] {
  const indices = new Set<number>();
  if (!rangeStr) return [];

  const parts = rangeStr.split(',');
  for (const part of parts) {
    const trimmedPart = part.trim();
    if (trimmedPart.includes('-')) {
      const [start, end] = trimmedPart.split('-').map(num => parseInt(num.trim(), 10));
      if (!isNaN(start) && !isNaN(end)) {
        for (let i = start; i <= end; i++) {
          if (i > 0 && i <= totalPages) {
            indices.add(i - 1); // Convert to 0-based index
          }
        }
      }
    } else {
      const pageNum = parseInt(trimmedPart, 10);
      if (!isNaN(pageNum) && pageNum > 0 && pageNum <= totalPages) {
        indices.add(pageNum - 1); // Convert to 0-based index
      }
    }
  }
  return Array.from(indices).sort((a, b) => a - b);
}

export async function splitPdfAction(prevState: any, formData: FormData) {
  await ensureTempDir();

  const file = formData.get("files") as File | null;
  const range = formData.get("range") as string | null;

  if (!file) {
    return { success: false, error: "No PDF file uploaded." };
  }
  if (!range) {
    return { success: false, error: "Page range is required." };
  }

  const originalPdfBytes = await file.arrayBuffer();
  const pdfDoc = await PDFDocument.load(originalPdfBytes);
  const totalPages = pdfDoc.getPageCount();

  const pageIndicesToCopy = parsePageRanges(range, totalPages);
  if (pageIndicesToCopy.length === 0) {
    return { success: false, error: "Invalid or empty page range specified." };
  }

  const newPdfDoc = await PDFDocument.create();
  const copiedPages = await newPdfDoc.copyPages(pdfDoc, pageIndicesToCopy);
  copiedPages.forEach((page) => newPdfDoc.addPage(page));

  const newPdfBytes = await newPdfDoc.save();
  const outputPath = path.join(TEMP_DIR, `${uuidv4()}-split.pdf`);
  await fs.writeFile(outputPath, newPdfBytes);

  return { success: true, downloadUrl: `/api/download/${path.basename(outputPath)}` };
}

export async function compressPdfAction(prevState: any, formData: FormData) {
  await ensureTempDir();

  const file = formData.get("files") as File | null;
  // const level = formData.get("level") as string | null; // Placeholder for compression level

  if (!file) {
    return { success: false, error: "No PDF file uploaded." };
  }

  try {
    const originalPdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(originalPdfBytes);

    // Note: pdf-lib's save method can optimize and remove unused objects,
    // which may result in a smaller file size. For more advanced compression
    // (e.g., image downsampling), a library like Ghostscript would be needed.
    const compressedPdfBytes = await pdfDoc.save({ useObjectStreams: true });

    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-compressed.pdf`);
    await fs.writeFile(outputPath, compressedPdfBytes);

    return { success: true, downloadUrl: `/api/download/${path.basename(outputPath)}` };
  } catch (error) {
    console.error("PDF compression error:", error);
    return { success: false, error: "Failed to compress PDF. The file might be corrupted or protected." };
  }
}

export async function editPdfAction(prevState: any, formData: FormData) {
  await ensureTempDir();

  const file = formData.get("files") as File | null;

  if (!file) {
    return { success: false, error: "No PDF file uploaded." };
  }

  try {
    // For now, the "edit" action is a placeholder.
    // It simply takes the uploaded file and saves it again.
    // You can add actual modification logic here in the future.
    const originalPdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(originalPdfBytes);

    const editedPdfBytes = await pdfDoc.save();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-edited.pdf`);
    await fs.writeFile(outputPath, editedPdfBytes);

    return { success: true, downloadUrl: `/api/download/${path.basename(outputPath)}` };
  } catch (error) {
    console.error("PDF edit error:", error);
    return { success: false, error: "Failed to process PDF. The file might be corrupted." };
  }
}