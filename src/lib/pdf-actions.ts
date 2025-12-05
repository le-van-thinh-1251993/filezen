"use server";

import { PDFDocument, degrees } from "pdf-lib";
import { promises as fs } from "fs";
import path from "path";
import { v4 as uuidv4 } from "uuid";
// Import thư viện docx để dùng trong hàm generateCoverLetter
import { Document, Packer, Paragraph, TextRun } from "docx"; 

// --- 1. KHAI BÁO BIẾN & HÀM PHỤ TRỢ (HELPERS) ---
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

// --- 2. CÁC HÀM XỬ LÝ CHÍNH (ACTIONS) ---

export async function mergePdf(prevState: unknown, formData: FormData) {
  const files = formData.getAll("files") as File[];
  // Xử lý logic để đảm bảo luôn có mảng file
  const fileList = files.length > 0 ? files : (formData.get("files") ? [formData.get("files") as File] : []);

  if (fileList.length < 2) return { success: false, error: "Please upload at least two PDF files." };

  try {
    const mergedPdf = await PDFDocument.create();
    for (const file of fileList) {
      if (file instanceof File) {
        const pdfBytes = await file.arrayBuffer();
        const pdf = await PDFDocument.load(pdfBytes);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        copiedPages.forEach((page) => mergedPdf.addPage(page));
      }
    }
    const mergedPdfBytes = await mergedPdf.save();
    
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-merged.pdf`);
    await fs.writeFile(outputPath, mergedPdfBytes); // fs.writeFile tự nhận Uint8Array
    
    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch (e) {
    console.error(e);
    return { success: false, error: "Merge failed. Check your files." };
  }
}

export async function splitPdf(prevState: unknown, formData: FormData) {
  const file = formData.get("file") as File;
  const range = formData.get("range") as string;
  if (!file || !range) return { success: false, error: "Missing file or range." };

  try {
    const pdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);

    const parsePageRange = (rangeStr: string, totalPages: number) => {
      const pages = new Set<number>();
      rangeStr.split(",").forEach((part) => {
        const [start, end] = part.split("-").map((p) => parseInt(p.trim()));
        if (!isNaN(start)) {
          if (!isNaN(end)) { for (let i = start; i <= end; i++) if (i >= 1 && i <= totalPages) pages.add(i - 1); }
          else { if (start >= 1 && start <= totalPages) pages.add(start - 1); }
        }
      });
      return Array.from(pages).sort((a, b) => a - b);
    };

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
    // useObjectStreams: false giúp giảm dung lượng trong một số trường hợp, 
    // nhưng nén PDF thực thụ khá phức tạp, đây là mức cơ bản.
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

export async function generateCoverLetter(prevState: unknown, formData: FormData) {
  const name = formData.get("name") as string;
  const role = formData.get("role") as string;
  const company = formData.get("company") as string;
  const experience = formData.get("experience") as string;

  if (!name || !role || !company || !experience) return { success: false, error: "Fill fields." };

  const content = `Date: ${new Date().toLocaleDateString()}\n\nDear Hiring Manager at ${company},\n\nI am applying for ${role}.\n${experience}\n\nSincerely,\n${name}`;

  try {
    await ensureTempDir();
    
    // 1. Tạo file PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    page.drawText(content, { x: 50, y: page.getHeight() - 50, size: 12 });
    const pdfPath = path.join(TEMP_DIR, `${uuidv4()}-cover.pdf`);
    await fs.writeFile(pdfPath, await pdfDoc.save());

    // 2. Tạo file DOCX (Word)
    const doc = new Document({ 
      sections: [{ 
        children: content.split('\n').map(t => new Paragraph({ children: [new TextRun(t)] })) 
      }] 
    });
    const docxPath = path.join(TEMP_DIR, `${uuidv4()}-cover.docx`);
    // Packer.toBuffer trả về Buffer, fs.writeFile ghi tốt
    const buffer = await Packer.toBuffer(doc);
    await fs.writeFile(docxPath, buffer);

    return { success: true, pdfUrl: createDownloadUrl(pdfPath), docxUrl: createDownloadUrl(docxPath) };
  } catch (e) { 
    console.error(e);
    return { success: false, error: "Gen failed." }; 
  }
}