import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import { withLogging, createErrorResponse } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const formData = await req.formData();
      const file = formData.get("files") as File | null;

      if (!file) {
        return createErrorResponse("PDF_COMPRESS_001", "No PDF file uploaded", 400, requestId);
      }

      const originalPdfBytes = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(originalPdfBytes);

      // Note: pdf-lib's save method can optimize and remove unused objects,
      // which may result in a smaller file size. For more advanced compression
      // (e.g., image downsampling), a library like Ghostscript would be needed.
      const compressedPdfBytes = await pdfDoc.save({ useObjectStreams: true });

      // Return file directly instead of saving to temp (Vercel serverless doesn't persist temp files)
      const baseFileName = file.name.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `${baseFileName}_compressed.pdf`;

      // Convert Uint8Array to Buffer for NextResponse
      const pdfBuffer = Buffer.from(compressedPdfBytes);

      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        },
      });
    } catch (err: any) {
      logger.error('PDF compress error', { error: err.message, stack: err.stack });
      return createErrorResponse("PDF_COMPRESS_500", "Compress failed. The file might be corrupted or protected.", 500, requestId);
    }
  });
}
