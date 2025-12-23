import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import { parsePageRanges } from "@/lib/pdf-actions";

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
    
    return new NextResponse(newPdfBytes, {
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