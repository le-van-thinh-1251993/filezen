import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import path from 'path';
import { promises as fs } from 'fs';
import { v4 as uuidv4 } from 'uuid';

const TEMP_DIR = path.join(process.cwd(), 'temp');

async function ensureTempDir() {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
}

function createDownloadUrl(filePath: string) {
  const fileName = path.basename(filePath);
  return `/api/download/${fileName}`;
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll('files') as File[];
    const fileList = files.length > 0 ? files : (formData.get('files') ? [formData.get('files')] : []);

    if (fileList.length < 2) {
      return NextResponse.json({ success: false, error: 'Please upload at least two PDF files.' }, { status: 400 });
    }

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
    await fs.writeFile(outputPath, mergedPdfBytes as Uint8Array);

    return NextResponse.json({ success: true, downloadUrl: createDownloadUrl(outputPath) });
  } catch (err) {
    console.error('Merge PDF error', err);
    return NextResponse.json({ success: false, error: 'Merge failed. Check your files.' }, { status: 500 });
  }
}
