// src/lib/cover-letter-actions.ts
"use server";

import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import path from "path";
import { promises as fs } from "fs";
import { v4 as uuidv4 } from "uuid";

const TEMP_DIR = path.join(process.cwd(), "temp");
const FONT_FILENAME = "NotoSans-Regular.ttf";
const FONT_URL = "https://raw.githubusercontent.com/google/fonts/main/ofl/notosans/NotoSans-Regular.ttf";

async function ensureTempDir() {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
}

async function loadFontBytes(): Promise<Uint8Array> {
  await ensureTempDir();
  const fontPath = path.join(TEMP_DIR, FONT_FILENAME);

  try {
    const cached = await fs.readFile(fontPath);
    return new Uint8Array(cached);
  } catch {
    // fall through to download
  }

  const res = await fetch(FONT_URL);
  if (!res.ok) {
    throw new Error("Unable to download font for Unicode text.");
  }
  const arrayBuffer = await res.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  await fs.writeFile(fontPath, buffer);
  return new Uint8Array(buffer);
}

export async function generateCoverLetter(formData: FormData) {
  await ensureTempDir();

  // SỬA: Lấy giá trị và kiểm tra type
  const getText = (key: string) => {
    const val = formData.get(key);
    return typeof val === "string" ? val : "";
  };

  const name = getText("name");
  const email = getText("email");
  const phone = getText("phone");
  const company = getText("company");
  const position = getText("position");
  const content = getText("content");
  const date = new Date().toLocaleDateString();

  try {
    const pdfDoc = await PDFDocument.create();
    pdfDoc.registerFontkit(fontkit);
    const page = pdfDoc.addPage([595, 842]); // A4 size
    let font;
    let safeName = name;
    let safeEmail = email;
    let safePhone = phone;
    let safeCompany = company;
    let safePosition = position;
    let safeContent = content;

    try {
      const fontBytes = await loadFontBytes();
      font = await pdfDoc.embedFont(fontBytes);
    } catch (fontErr) {
      console.error("Cover letter font load error:", fontErr);
      // Fallback: use Standard font and strip diacritics to avoid WinAnsi errors
      const normalize = (text: string) =>
        text
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[\u0102\u0103]/g, "a")
          .replace(/[\u0110\u0111]/g, (m) => (m === "Đ" ? "D" : "d"));
      safeName = normalize(name);
      safeEmail = normalize(email);
      safePhone = normalize(phone);
      safeCompany = normalize(company);
      safePosition = normalize(position);
      safeContent = normalize(content);
      font = await pdfDoc.embedStandardFont(StandardFonts.Helvetica);
    }
    
    const { width, height } = page.getSize();
    const fontSize = 12;
    
    // Draw content
    page.drawText(safeName || "", {
      x: 50,
      y: height - 50,
      size: 16,
      font,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(`${safeEmail || ""} | ${safePhone || ""}`, {
      x: 50,
      y: height - 80,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(date, {
      x: width - 100,
      y: height - 50,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(`To: ${safeCompany || ""}`, {
      x: 50,
      y: height - 120,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(`Position: ${safePosition || ""}`, {
      x: 50,
      y: height - 140,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    });
    
    page.drawText("Dear Hiring Manager,", {
      x: 50,
      y: height - 180,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    });
    
    // Add content with simple wrapping
    const maxWidth = width - 100;
    const words = (safeContent || "").split(/\s+/);
    let y = height - 220;
    let line = "";
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, fontSize);
      if (testWidth > maxWidth) {
        page.drawText(line, { x: 50, y, size: fontSize, font, color: rgb(0, 0, 0) });
        y -= 20;
        line = word;
        if (y < 60) break;
      } else {
        line = testLine;
      }
    }
    if (line && y >= 60) {
      page.drawText(line, { x: 50, y, size: fontSize, font, color: rgb(0, 0, 0) });
      y -= 20;
    }
    
    page.drawText("Sincerely,", {
      x: 50,
      y: y - 40,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    });
    
    page.drawText(safeName || "", {
      x: 50,
      y: y - 60,
      size: fontSize,
      font,
      color: rgb(0, 0, 0),
    });

    const pdfBytes = await pdfDoc.save();
    const outputFile = `${uuidv4()}-cover-letter.pdf`;
    const outputPath = path.join(TEMP_DIR, outputFile);
    await fs.writeFile(outputPath, pdfBytes);

    // Also expose a data URL so the client can download immediately without relying on temp file routing.
    const dataUrl = `data:application/pdf;base64,${Buffer.from(pdfBytes).toString("base64")}`;

    return {
      success: true,
      downloadUrl: dataUrl,
      fileName: outputFile,
      fallbackUrl: `/api/download/${outputFile}`,
      message: "Cover letter generated successfully",
    };
  } catch (error) {
    console.error("Cover letter generation error:", error);
    const message = error instanceof Error ? error.message : "Failed to generate cover letter.";
    return { success: false, error: message };
  }
}