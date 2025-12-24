import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import mammoth from "mammoth";

// Vercel serverless function config - required for Buffer and Node.js APIs
export const runtime = 'nodejs';
export const maxDuration = 30;
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = [
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword"
    ];
    
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Please upload a Word document (.docx or .doc)" },
        { status: 400 }
      );
    }

    // Check if file is .docx (mammoth only supports .docx, not .doc)
    const isDocx = file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" || 
                   file.name.toLowerCase().endsWith('.docx');
    
    if (!isDocx) {
      return NextResponse.json(
        { success: false, error: "Only .docx files are supported. Please convert .doc to .docx first." },
        { status: 400 }
      );
    }

    // Read and extract text from Word
    const arrayBuffer = await file.arrayBuffer();
    const docxBuffer = Buffer.from(arrayBuffer);
    
    let text: string;
    try {
      const result = await mammoth.extractRawText({ buffer: docxBuffer });
      text = result.value;
    } catch (mammothError) {
      console.error("Mammoth extraction error:", mammothError);
      return NextResponse.json(
        { 
          success: false, 
          error: `Failed to extract text from Word document: ${mammothError instanceof Error ? mammothError.message : String(mammothError)}` 
        },
        { status: 500 }
      );
    }
    
    if (!text.trim()) {
      return NextResponse.json(
        { success: false, error: "No text content found in document" },
        { status: 400 }
      );
    }

    // Sanitize text to remove Vietnamese diacritics (use ASCII only)
    const sanitize = (str: string): string => {
      return str
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^\x00-\x7F]/g, ''); // Remove all non-ASCII
    };
    
    text = sanitize(text);

    // Create PDF using pdf-lib with standard font (Helvetica)
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const fontSize = 12;
    const lineHeight = fontSize * 1.5;
    const margin = 50;
    const pageWidth = 595;
    const pageHeight = 842;
    const maxWidth = pageWidth - (margin * 2);

    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let yPosition = pageHeight - margin;

    // Process text line by line with word wrapping
    const lines = text.split('\n');
    
    for (const line of lines) {
      if (!line.trim()) {
        yPosition -= lineHeight / 2;
        continue;
      }

      const words = line.split(' ');
      let currentLine = '';

      for (const word of words) {
        const testLine = currentLine ? `${currentLine} ${word}` : word;
        const width = font.widthOfTextAtSize(testLine, fontSize);

        if (width > maxWidth && currentLine) {
          page.drawText(currentLine, {
            x: margin,
            y: yPosition,
            size: fontSize,
            font,
            color: rgb(0, 0, 0),
          });

          yPosition -= lineHeight;
          currentLine = word;

          if (yPosition < margin) {
            page = pdfDoc.addPage([pageWidth, pageHeight]);
            yPosition = pageHeight - margin;
          }
        } else {
          currentLine = testLine;
        }
      }

      if (currentLine) {
        page.drawText(currentLine, {
          x: margin,
          y: yPosition,
          size: fontSize,
          font,
          color: rgb(0, 0, 0),
        });

        yPosition -= lineHeight;

        if (yPosition < margin) {
          page = pdfDoc.addPage([pageWidth, pageHeight]);
          yPosition = pageHeight - margin;
        }
      }
    }

    // Generate PDF bytes
    const pdfBytes = await pdfDoc.save();
    const fileName = file.name.replace(/\.(docx?|doc)$/i, ".pdf");
    
    // Sanitize filename for header (must be ASCII only for ByteString)
    const sanitizeFilename = (name: string): string => {
      // Remove all non-ASCII characters and replace special chars with underscore
      return name
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '') // Remove diacritics
        .replace(/[^\x00-\x7F]/g, '') // Remove all non-ASCII
        .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace special chars
        .substring(0, 100); // Limit length
    };
    
    const safeFileName = sanitizeFilename(fileName) || 'converted.pdf';

    // Return PDF as blob - convert Uint8Array to Buffer
    // Use only ASCII filename in header to avoid ByteString error
    const response = new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
      },
    });
    
    
    return response;

  } catch (error) {
    console.error("Word to PDF conversion error:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    const errorStack = error instanceof Error ? error.stack : undefined;
    console.error("Error details:", { errorMessage, errorStack });
    return NextResponse.json(
      { 
        success: false, 
        error: errorMessage || "Conversion failed",
        details: process.env.NODE_ENV === 'development' ? errorStack : undefined
      },
      { status: 500 }
    );
  }
}
