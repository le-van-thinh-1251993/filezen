import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";

// Parse page ranges (e.g., "1-3,5,7-9" -> [0,1,2,4,6,7,8])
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

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("files") as File | null;
    const range = formData.get("range") as string | null;

    if (!file) {
      return NextResponse.json(
        { success: false, error: "No PDF file uploaded." },
        { status: 400 }
      );
    }
    if (!range) {
      return NextResponse.json(
        { success: false, error: "Page range is required." },
        { status: 400 }
      );
    }

    const originalPdfBytes = await file.arrayBuffer();
    const pdfDoc = await PDFDocument.load(originalPdfBytes);
    const totalPages = pdfDoc.getPageCount();

    const pageIndicesToCopy = parsePageRanges(range, totalPages);
    if (pageIndicesToCopy.length === 0) {
      return NextResponse.json(
        { success: false, error: "Invalid or empty page range specified." },
        { status: 400 }
      );
    }

    const newPdfDoc = await PDFDocument.create();
    const copiedPages = await newPdfDoc.copyPages(pdfDoc, pageIndicesToCopy);
    copiedPages.forEach((page) => newPdfDoc.addPage(page));

    const newPdfBytes = await newPdfDoc.save();

    // Return file directly instead of saving to temp (Vercel serverless doesn't persist temp files)
    const baseFileName = file.name.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = `${baseFileName}_split_${pageIndicesToCopy.length}pages.pdf`;
    
    // Convert Uint8Array to Buffer for NextResponse
    const pdfBuffer = Buffer.from(newPdfBytes);
    
    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
      },
    });
  } catch (err: any) {
    console.error("Split PDF error", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Split failed. Please check your file and page range." },
      { status: 500 }
    );
  }
}