"use server";

import { promises as fs } from "fs";
import path from "path";
import { PDFDocument, degrees } from "pdf-lib"; // Nhớ có degrees để xoay PDF
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { Packer, Paragraph, TextRun, Document } from "docx";
import * as XLSX from "xlsx"; // Thư viện Excel
import mammoth from "mammoth"; // Thư viện Word

const TEMP_DIR = path.join(process.cwd(), "temp");

// --- UTILITIES ---
const ensureTempDir = async () => {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
};

function createDownloadUrl(filePath: string): string {
  const fileName = path.basename(filePath);
  return `/api/download/${fileName}`;
}

// ---------------------------------------------------------
// 1. PDF TOOLS
// ---------------------------------------------------------

export async function mergePdf(prevState: unknown, formData: FormData) {
  const files = formData.getAll("files") as File[];
  // Xử lý trường hợp upload 1 file hoặc nhiều file
  const fileList = files.length > 0 ? files : (formData.get("files") ? [formData.get("files")] : []);

  if (fileList.length < 2) return { success: false, error: "Please upload at least two PDF files." };

  try {
    const mergedPdf = await PDFDocument.create();
    for (const file of fileList) {
      if(file instanceof File) {
          const pdfBytes = await file.arrayBuffer();
          const pdf = await PDFDocument.load(pdfBytes);
          const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
          copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
    }
    const mergedPdfBytes = await mergedPdf.save();
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-merged.pdf`);
    await fs.writeFile(outputPath, mergedPdfBytes);
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch {
    return { success: false, error: "Merge failed. Check your files." };
  }
}

function parsePageRange(range: string, totalPages: number): number[] {
  const pages = new Set<number>();
  range.split(",").forEach((part) => {
    const [start, end] = part.split("-").map((p) => parseInt(p.trim()));
    if (!isNaN(start)) {
      if (!isNaN(end)) { for (let i = start; i <= end; i++) if (i >= 1 && i <= totalPages) pages.add(i - 1); } 
      else { if (start >= 1 && start <= totalPages) pages.add(start - 1); }
    }
  });
  return Array.from(pages).sort((a, b) => a - b);
}

export async function splitPdf(prevState: unknown, formData: FormData) {
  const file = formData.get("file") as File;
  const range = formData.get("range") as string;
  if (!file || !range) return { success: false, error: "Missing file or range." };

  try {
    const pdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const pageIndices = parsePageRange(range, pdfDoc.getPageCount());
    
    if (pageIndices.length === 0) return { success: false, error: "Invalid range." };

    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices);
    copiedPages.forEach((page) => newPdf.addPage(page));

    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-split.pdf`);
    await fs.writeFile(outputPath, await newPdf.save());
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch {
    return { success: false, error: "Split failed." };
  }
}

export async function compressPdf(prevState: unknown, formData: FormData) {
    const file = formData.get("file") as File;
    if (!file) return { success: false, error: "Upload a PDF." };
    try {
        const pdfBytes = await file.arrayBuffer();
        const pdfDoc = await PDFDocument.load(pdfBytes);
        await ensureTempDir();
        const outputPath = path.join(TEMP_DIR, `${uuidv4()}-compressed.pdf`);
        await fs.writeFile(outputPath, await pdfDoc.save({ useObjectStreams: false }));
        return { success: true, downloadUrl: createDownloadUrl(outputPath) };
    } catch { return { success: false, error: "Compression failed." }; }
}

export async function editPdf(prevState: unknown, formData: FormData) {
  const file = formData.get("file") as File;
  const rotation = parseInt(formData.get("rotation") as string) || 0;
  if (!file) return { success: false, error: "Upload a PDF." };

  try {
    const pdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);
    pdfDoc.getPages().forEach((page) => {
      page.setRotation(degrees(page.getRotation().angle + rotation));
    });
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-rotated.pdf`);
    await fs.writeFile(outputPath, await pdfDoc.save());
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch { return { success: false, error: "Edit failed." }; }
}

// ---------------------------------------------------------
// 2. IMAGE TOOLS
// ---------------------------------------------------------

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

// ---------------------------------------------------------
// 3. WORD & EXCEL TOOLS
// ---------------------------------------------------------

export async function convertExcelToCsv(prevState: any, formData: FormData) {
  const file = formData.get("file") as File;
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
  } catch (e) { console.error(e); return { success: false, error: "Excel conversion failed." }; }
}

export async function convertWordToText(prevState: any, formData: FormData) {
  const file = formData.get("file") as File;
  if (!file) return { success: false, error: "Upload a Word file." };

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await mammoth.extractRawText({ buffer: buffer });
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-extracted.txt`);
    await fs.writeFile(outputPath, result.value);
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch (e) { console.error(e); return { success: false, error: "Word conversion failed." }; }
}

// ---------------------------------------------------------
// 4. TEXT & TEMPLATE TOOLS
// ---------------------------------------------------------

export async function handleBase64(prevState: any, formData: FormData) {
    const text = formData.get("text") as string;
    const action = formData.get("action") as "encode" | "decode";
    try {
        const result = action === "encode" 
            ? Buffer.from(text).toString("base64")
            : Buffer.from(text, "base64").toString("utf-8");
        return { success: true, result };
    } catch { return { success: false, error: "Invalid input." }; }
}

export async function beautifyJson(prevState: any, formData: FormData) {
    try {
        return { success: true, result: JSON.stringify(JSON.parse(formData.get("text") as string), null, 2) };
    } catch { return { success: false, error: "Invalid JSON." }; }
}

const coverLetterSchema = z.object({
    name: z.string().min(1), role: z.string().min(1),
    company: z.string().min(1), experience: z.string().min(1),
});

export async function generateCoverLetter(prevState: any, formData: FormData) {
    const val = coverLetterSchema.safeParse({
        name: formData.get("name"), role: formData.get("role"),
        company: formData.get("company"), experience: formData.get("experience"),
    });
    if (!val.success) return { success: false, error: "Fill fields." };
    
    const { name, role, company, experience } = val.data;
    const content = `Date: ${new Date().toLocaleDateString()}\n\nDear Hiring Manager at ${company},\n\nI am applying for ${role}.\n${experience}\n\nSincerely,\n${name}`;

    try {
        await ensureTempDir();
        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage();
        page.drawText(content, { x: 50, y: page.getHeight() - 50, size: 12 });
        const pdfPath = path.join(TEMP_DIR, `${uuidv4()}-cover.pdf`);
        await fs.writeFile(pdfPath, await pdfDoc.save());

        const doc = new Document({ sections: [{ children: content.split('\n').map(t => new Paragraph({ children: [new TextRun(t)] })) }] });
        const docxPath = path.join(TEMP_DIR, `${uuidv4()}-cover.docx`);
        await fs.writeFile(docxPath, await Packer.toBuffer(doc));

        return { success: true, pdfUrl: createDownloadUrl(pdfPath), docxUrl: createDownloadUrl(docxPath) };
    } catch { return { success: false, error: "Gen failed." }; }
}