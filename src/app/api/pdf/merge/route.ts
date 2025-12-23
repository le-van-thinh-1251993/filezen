import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import { withLogging, createErrorResponse } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const formData = await req.formData();
      const files = formData.getAll('files') as File[];
      const fileList = files.length > 0 ? files : (formData.get('files') ? [formData.get('files')] : []);

      if (fileList.length < 2) {
        return createErrorResponse("PDF_MERGE_001", "Please upload at least two PDF files", 400, requestId);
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

      // Return file directly instead of saving to temp (Vercel serverless doesn't persist temp files)
      const baseFileName = fileList.length > 0 && fileList[0] instanceof File 
        ? fileList[0].name.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_')
        : 'merged';
      const fileName = `${baseFileName}_merged_${fileList.length}files.pdf`;
      
      // Convert Uint8Array to Buffer for NextResponse
      const pdfBuffer = Buffer.from(mergedPdfBytes);
      
      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        },
      });
    } catch (err: any) {
      logger.error('Merge PDF error', { error: err.message, stack: err.stack });
      return createErrorResponse("PDF_MERGE_500", "Merge failed. Check your files", 500, requestId);
    }
  });
}
