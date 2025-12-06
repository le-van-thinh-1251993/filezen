// src/lib/cover-letter-actions.ts
"use server";

import { PDFDocument, rgb } from "pdf-lib";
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

export async function generateCoverLetter(formData: FormData) {
  await ensureTempDir();

  // SỬA: Lấy giá trị và kiểm tra type
  const name = formData.get("name") as string;
  const email = formData.get("email") as string;
  const phone = formData.get("phone") as string;
  const company = formData.get("company") as string;
  const position = formData.get("position") as string;
  const content = formData.get("content") as string;
  const date = new Date().toLocaleDateString();

  try {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]); // A4 size
    
    const { width, height } = page.getSize();
    const fontSize = 12;
    
    // Draw content
    page.drawText(name || "", {
      x: 50,
      y: height - 50,
      size: 16,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(`${email || ""} | ${phone || ""}`, {
      x: 50,
      y: height - 80,
      size: fontSize,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(date, {
      x: width - 100,
      y: height - 50,
      size: fontSize,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(`To: ${company || ""}`, {
      x: 50,
      y: height - 120,
      size: fontSize,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(`Position: ${position || ""}`, {
      x: 50,
      y: height - 140,
      size: fontSize,
      color: rgb(0, 0, 0),
    });
    
    page.drawText("Dear Hiring Manager,", {
      x: 50,
      y: height - 180,
      size: fontSize,
      color: rgb(0, 0, 0),
    });
    
    // Add content - SỬA: Kiểm tra content không phải là File
    const lines = (content || "").split('\n');
    let y = height - 220;
    
    for (const line of lines) {
      if (y < 50) break;
      page.drawText(line, {
        x: 50,
        y,
        size: fontSize,
        color: rgb(0, 0, 0),
      });
      y -= 20;
    }
    
    page.drawText("Sincerely,", {
      x: 50,
      y: y - 40,
      size: fontSize,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(name || "", {
      x: 50,
      y: y - 60,
      size: fontSize,
      color: rgb(0, 0, 0),
    });

    const pdfBytes = await pdfDoc.save();
    const outputPath = path.join(TEMP_DIR, `${uuidv4()}-cover-letter.pdf`);
    await fs.writeFile(outputPath, pdfBytes);

    return { 
      success: true, 
      downloadUrl: `/api/download/${path.basename(outputPath)}`,
      message: "Cover letter generated successfully" 
    };
  } catch (error) {
    console.error("Cover letter generation error:", error);
    return { success: false, error: "Failed to generate cover letter." };
  }
}