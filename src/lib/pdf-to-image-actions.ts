"use server";

import { ActionState } from "@/types/actions";
import { PDFDocument } from "pdf-lib";
import path from "path";
import { promises as fs } from "fs";
import { v4 as uuidv4 } from "uuid";
import JSZip from "jszip";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

const TEMP_DIR = path.join(process.cwd(), "temp");

async function ensureTempDir() {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
}

/**
 * Convert PDF page to image using Poppler (pdftoppm)
 */
async function convertPdfPageToImage(
  pdfBuffer: Buffer,
  pageIndex: number,
  format: string,
  quality: number,
  pageCount: number
): Promise<Buffer> {
  const sharp = (await import("sharp")).default;
  const Poppler = (await import("node-poppler")).default;
  
  try {
    // Save PDF to temp file
    const tempPdfPath = path.join(TEMP_DIR, `temp_${uuidv4()}.pdf`);
    const tempOutputPrefix = path.join(TEMP_DIR, `page_${uuidv4()}`);
    
    await fs.writeFile(tempPdfPath, pdfBuffer);
    
    // Use Poppler to convert PDF to image
    const poppler = new Poppler();
    
    // Convert specific page to PNG
    const outputImagePath = `${tempOutputPrefix}.png`;
    
    await poppler.pdfToCairo(tempPdfPath, outputImagePath, {
      firstPageToConvert: pageIndex + 1,
      lastPageToConvert: pageIndex + 1,
      pngFile: true,
      singleFile: true,
      resolutionXAxis: 150,
      resolutionYAxis: 150,
    });
    
    // Read generated image
    let imageBuffer = await fs.readFile(outputImagePath);
    
    // Convert to requested format
    if (format === "jpg") {
      const jpgBuffer = await sharp(imageBuffer).jpeg({ quality }).toBuffer();
      imageBuffer = Buffer.from(jpgBuffer);
    }
    
    // Cleanup temp files
    await fs.unlink(tempPdfPath).catch(() => {});
    await fs.unlink(outputImagePath).catch(() => {});
    
    return imageBuffer;
    
  } catch (error) {
    // Poppler failed, return placeholder with page info
    console.error("PDF rendering error:", error);
    
    const svgText = `
      <svg width="1200" height="1600" xmlns="http://www.w3.org/2000/svg">
        <rect width="100%" height="100%" fill="#f9fafb"/>
        <rect x="50" y="50" width="1100" height="1500" fill="white" stroke="#e5e7eb" stroke-width="2"/>
        
        <text x="50%" y="35%" font-family="Arial, sans-serif" font-size="64" font-weight="bold" text-anchor="middle" fill="#1f2937">
          📄
        </text>
        <text x="50%" y="42%" font-family="Arial, sans-serif" font-size="48" font-weight="bold" text-anchor="middle" fill="#374151">
          Page ${pageIndex + 1}
        </text>
        <text x="50%" y="48%" font-family="Arial, sans-serif" font-size="24" text-anchor="middle" fill="#6b7280">
          of ${pageCount} pages
        </text>
        
        <line x1="300" y1="820" x2="900" y2="820" stroke="#e5e7eb" stroke-width="2"/>
        
        <text x="50%" y="56%" font-family="Arial, sans-serif" font-size="20" text-anchor="middle" fill="#9ca3af">
          Preview placeholder - Actual PDF content cannot be rendered
        </text>
        <text x="50%" y="60%" font-family="Arial, sans-serif" font-size="18" text-anchor="middle" fill="#9ca3af">
          Server-side PDF rendering requires external dependencies
        </text>
        <text x="50%" y="64%" font-family="Arial, sans-serif" font-size="18" text-anchor="middle" fill="#9ca3af">
          (Poppler/Ghostscript binaries not available)
        </text>
      </svg>
    `;
    
    let buffer = await sharp(Buffer.from(svgText)).toBuffer();
    
    if (format === "jpg") {
      buffer = await sharp(buffer).jpeg({ quality }).toBuffer();
    }
    
    return buffer;
  }
}

/**
 * Convert PDF pages to images (JPG or PNG)
 */
export async function pdfToImageAction(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  await ensureTempDir();

  try {
    const file = formData.get("files") as File | null;
    const format = (formData.get("format") as string) || "png";
    const quality = parseInt((formData.get("quality") as string) || "90", 10);
    
    if (!file) {
      return { success: false, error: "No file uploaded." };
    }

    if (file.type !== "application/pdf") {
      return { success: false, error: "Please upload a PDF file." };
    }

    // Read PDF file
    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    
    // Load PDF
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pageCount = pdfDoc.getPageCount();
    
    if (pageCount === 0) {
      return { success: false, error: "PDF has no pages." };
    }

    const images: Buffer[] = [];
    
    // Convert each page to image
    for (let i = 0; i < pageCount; i++) {
      const imageBuffer = await convertPdfPageToImage(
        pdfBuffer,
        i,
        format,
        quality,
        pageCount
      );
      
      images.push(imageBuffer);
    }

    // If single page, return image directly
    if (images.length === 1) {
      const base64 = images[0].toString("base64");
      const mimeType = format === "jpg" ? "image/jpeg" : "image/png";
      const dataUri = `data:${mimeType};base64,${base64}`;
      
      return {
        success: true,
        downloadUrl: dataUri,
        fileName: file.name.replace(/\.pdf$/i, `.${format}`),
      };
    }

    // Multiple pages: create ZIP file
    const zip = new JSZip();
    
    images.forEach((imageBuffer, index) => {
      const pageNum = String(index + 1).padStart(3, "0");
      zip.file(`page_${pageNum}.${format}`, imageBuffer);
    });
    
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
    const base64 = zipBuffer.toString("base64");
    const dataUri = `data:application/zip;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: file.name.replace(/\.pdf$/i, "_images.zip"),
    };
  } catch (error) {
    console.error("PDF to Image conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert PDF to images.",
    };
  }
}
