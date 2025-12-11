"use server";

import { ActionState } from "@/types/actions";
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

/**
 * Convert multiple images to a single PDF
 */
export async function imageToPdfAction(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  await ensureTempDir();

  try {
    const files = formData.getAll("files") as File[];
    
    if (!files || files.length === 0) {
      return { success: false, error: "No images uploaded." };
    }

    // Validate all files are images
    const validImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const invalidFiles = files.filter(f => !validImageTypes.includes(f.type));
    
    if (invalidFiles.length > 0) {
      return { 
        success: false, 
        error: `Invalid file type(s): ${invalidFiles.map(f => f.name).join(", ")}. Only JPG, PNG, and WebP are supported.` 
      };
    }

    // Create PDF document
    const pdfDoc = await PDFDocument.create();

    // Add each image as a new page
    for (const file of files) {
      const imageBytes = await file.arrayBuffer();
      const imageBuffer = Buffer.from(imageBytes);
      
      let image;
      
      // Embed image based on type
      if (file.type === "image/jpeg" || file.type === "image/jpg") {
        image = await pdfDoc.embedJpg(imageBuffer);
      } else if (file.type === "image/png") {
        image = await pdfDoc.embedPng(imageBuffer);
      } else {
        // For WebP or others, convert to PNG first using sharp
        const sharp = (await import("sharp")).default;
        const pngBuffer = await sharp(imageBuffer).png().toBuffer();
        image = await pdfDoc.embedPng(pngBuffer);
      }
      
      // Create page with image dimensions
      const { width, height } = image.scale(1);
      const page = pdfDoc.addPage([width, height]);
      
      // Draw image to fill entire page
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: width,
        height: height,
      });
    }

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    
    // Convert to base64 data URI
    const base64 = Buffer.from(pdfBytes).toString("base64");
    const dataUri = `data:application/pdf;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: `images_${files.length}_pages.pdf`,
    };
  } catch (error) {
    console.error("Image to PDF conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert images to PDF.",
    };
  }
}
