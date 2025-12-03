"use server";

import { promises as fs } from "fs";
import path from "path";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";
import { v4 as uuidv4 } from "uuid";
import { Packer, Paragraph, TextRun, Document } from "docx";
import { coverLetterSchema, FormState, resizeImageSchema } from "./schemas";

const TEMP_DIR = path.join(process.cwd(), "temp");

// Ensure temp directory exists
const ensureTempDir = async () => {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
};

// --- Helper Functions ---
async function saveFile(file: File): Promise<string> {
  await ensureTempDir();
  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);
  const filePath = path.join(TEMP_DIR, `${uuidv4()}-${file.name}`);
  await fs.writeFile(filePath, buffer);
  return filePath;
}

function createDownloadUrl(filePath: string): string {
  const fileName = path.basename(filePath);
  return `/api/download/${fileName}`;
}

// --- PDF Actions ---

export async function mergePdf(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const files = formData.getAll("files") as File[];
  if (files.length < 2 || files.some((f) => f.size === 0)) {
    return {
      success: false,
      message: "Please upload at least two valid PDF files to merge.",
    };
  }

  try {
    const mergedPdf = await PDFDocument.create();
    for (const file of files) {
      if (file.type !== "application/pdf") {
        return {
          success: false,
          message: `File "${file.name}" is not a PDF.`,
        };
      }
      const pdfBytes = await file.arrayBuffer();
      const pdf = await PDFDocument.load(pdfBytes);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      copiedPages.forEach((page) => mergedPdf.addPage(page));
    }

    const mergedPdfBytes = await mergedPdf.save();
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-merged.pdf`);
    await fs.writeFile(outputPath, mergedPdfBytes);

    return {
      success: true,
      message: "PDFs merged successfully!",
      downloadUrl: createDownloadUrl(outputPath),
    };
  } catch (error) {
    console.error(error);
    return {
      success: false,
      message:
        "Failed to merge PDFs. Please ensure you are uploading valid PDF files.",
    };
  }
}

// --- Image Actions ---

export async function resizeImage(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const file = formData.get("file") as File;
  if (!file || file.size === 0) {
    return { success: false, message: "Please upload an image file." };
  }

  const validatedFields = resizeImageSchema.safeParse({
    width: formData.get("width"),
    height: formData.get("height"),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Invalid dimensions provided.",
      issues: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { width, height } = validatedFields.data;

  try {
    const inputPath = await saveFile(file);
    const outputPath = path.join(
      TEMP_DIR,
      `${uuidv4()}-resized-${path.basename(file.name)}`
    );

    await sharp(inputPath).resize(width, height).toFile(outputPath);

    await fs.unlink(inputPath); // Clean up original file

    return {
      success: true,
      message: "Image resized successfully!",
      downloadUrl: createDownloadUrl(outputPath),
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Failed to resize image." };
  }
}

// --- Text Actions ---

export async function handleBase64(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const text = formData.get("text") as string;
  const action = formData.get("action") as "encode" | "decode";

  if (!text) {
    return { success: false, message: "Please enter text to process." };
  }

  try {
    let result: string;
    if (action === "encode") {
      result = Buffer.from(text, "utf-8").toString("base64");
    } else {
      result = Buffer.from(text, "base64").toString("utf-8");
    }
    return { success: true, message: "Operation successful!", result };
  } catch (error) {
    return {
      success: false,
      message: "Invalid input for the selected operation.",
    };
  }
}

export async function beautifyJson(
  prevState: FormState,
  formData: FormData
): Promise<FormS> {
  const text = formData.get("text") as string;
  if (!text) {
    return { success: false, message: "Please enter JSON to beautify." };
  }

  try {
    const parsed = JSON.parse(text);
    const result = JSON.stringify(parsed, null, 2);
    return { success: true, message: "JSON beautified!", result };
  } catch (error) {
    return { success: false, message: "Invalid JSON provided." };
  }
}

// --- Template Generator Actions ---

export async function generateCoverLetter(
  prevState: FormState,
  formData: FormData
): Promise<FormState> {
  const validatedFields = coverLetterSchema.safeParse(
    Object.fromEntries(formData.entries())
  );

  if (!validatedFields.success) {
    return {
      success: false,
      message: "Please fill all required fields.",
      issues: validatedFields.error.flatten().fieldErrors,
    };
  }

  const { name, role, company, experience } = validatedFields.data;
  const date = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const content = `...`; // Same content as generated

  try {
    await ensureTempDir();

    // Generate PDF
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    page.drawText(content.trim(), {
      x: 50,
      y: page.getHeight() - 70,
      size: 12,
      lineHeight: 15,
    });
    const pdfBytes = await pdfDoc.save();
    const pdfPath = path.join(TEMP_DIR, `${uuidv4()}-cover-letter.pdf`);
    await fs.writeFile(pdfPath, pdfBytes);

    // Generate DOCX
    const doc = new Document({
      sections: [
        {
          children: content
            .trim()
            .split("\n\n")
            .map((p) => new Paragraph({ children: [new TextRun(p)] })),
        },
      ],
    });
    const docxBuffer = await Packer.toBuffer(doc);
    const docxPath = path.join(TEMP_DIR, `${uuidv4()}-cover-letter.docx`);
    await fs.writeFile(docxPath, docxBuffer);

    return {
      success: true,
      message: "Documents generated successfully!",
      pdfUrl: createDownloadUrl(pdfPath),
      docxUrl: createDownloadUrl(docxPath),
    };
  } catch (error) {
    console.error(error);
    return { success: false, message: "Failed to generate documents." };
  }
}
// 1. Hàm hỗ trợ phân tích chuỗi trang (Ví dụ: "1-3, 5" -> [0, 1, 2, 4])
function parsePageRange(range: string, totalPages: number): number[] {
  const pages = new Set<number>();
  const parts = range.split(",");

  parts.forEach((part) => {
    const [start, end] = part.split("-").map((p) => parseInt(p.trim()));
    if (!isNaN(start)) {
      if (!isNaN(end)) {
        // Xử lý khoảng (ví dụ: 1-3)
        for (let i = start; i <= end; i++) {
          if (i >= 1 && i <= totalPages) pages.add(i - 1);
        }
      } else {
        // Xử lý trang đơn (ví dụ: 5)
        if (start >= 1 && start <= totalPages) pages.add(start - 1);
      }
    }
  });

  return Array.from(pages).sort((a, b) => a - b);
}

// 2. Action Split PDF
export async function splitPdf(prevState: any, formData: FormData) {
  const file = formData.get("file") as File;
  const range = formData.get("range") as string; // Ví dụ: "1-5"

  if (!file || !range) {
    return { success: false, error: "Please upload a file and enter page range." };
  }

  try {
    const pdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(pdfBytes);
    const totalPages = pdfDoc.getPageCount();
    
    // Lấy danh sách trang cần tách
    const pageIndices = parsePageRange(range, totalPages);

    if (pageIndices.length === 0) {
        return { success: false, error: "Invalid page range." };
    }

    // Tạo file PDF mới chỉ chứa các trang đã chọn
    const newPdf = await PDFDocument.create();
    const copiedPages = await newPdf.copyPages(pdfDoc, pageIndices);
    copiedPages.forEach((page) => newPdf.addPage(page));

    const newPdfBytes = await newPdf.save();
    
    // Lưu file
    await ensureTempDir();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-split.pdf`);
    await fs.writeFile(outputPath, newPdfBytes);

    return { success: true, downloadUrl: createDownloadUrl(outputPath) };
  } catch (error) {
    console.error(error);
    return { success: false, error: "Failed to split PDF." };
  }
}

// 3. Action Compress PDF (Cơ bản: Tối ưu hóa lại cấu trúc file)
export async function compressPdf(prevState: any, formData: FormData) {
    const file = formData.get("file") as File;
    if (!file) return { success: false, error: "Please upload a PDF file." };

    try {
        const pdfBytes = await file.arrayBuffer();
        // Load PDF (chức năng nén của pdf-lib khá hạn chế, đây là cách tối ưu lại object)
        const pdfDoc = await PDFDocument.load(pdfBytes);
        
        // Save lại file (thường sẽ giảm dung lượng nếu file gốc chứa nhiều rác)
        const compressedPdfBytes = await pdfDoc.save({ useObjectStreams: false }); 
        
        await ensureTempDir();
        const outputPath = path.join(TEMP_DIR, `${uuidv4()}-compressed.pdf`);
        await fs.writeFile(outputPath, compressedPdfBytes);

        return { success: true, downloadUrl: createDownloadUrl(outputPath) };
    } catch (error) {
        console.error(error);
        return { success: false, error: "Failed to compress PDF." };
    }
}