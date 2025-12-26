import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import { withLogging, createErrorResponse } from '@/lib/middleware';
import { requireSession } from '@/lib/role-guard';
import { createJobTracker, updateJobSuccess, updateJobFailed, uploadJobResult } from '@/lib/job-tracker';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    const auth = await requireSession(request);
    const userId = auth.ok ? (auth.session.userId || auth.session.user?.id) : null;
    let jobTracker: Awaited<ReturnType<typeof createJobTracker>> | null = null;

    try {
      const formData = await request.formData();
      const file = formData.get("files") as File | null;

      if (!file) {
        return createErrorResponse("PDF_COMPRESS_001", "No PDF file uploaded", 400, requestId);
      }

      jobTracker = await createJobTracker({
        userId: userId ?? null,
        tool: "pdf-compress",
        file,
        params: {},
      });

      const originalPdfBytes = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(originalPdfBytes);

      const compressedPdfBytes = await pdfDoc.save({ useObjectStreams: true });
      const pdfBuffer = Buffer.from(compressedPdfBytes);

      // Upload result to S3
      let resultKey: string | null = null;
      if (jobTracker) {
        resultKey = await uploadJobResult(jobTracker.jobId, pdfBuffer, "application/pdf");
        await updateJobSuccess(jobTracker.jobId, resultKey);
      }

      const baseFileName = file.name.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `${baseFileName}_compressed.pdf`;

      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        },
      });
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : "Compress failed. The file might be corrupted or protected.";
      logger.error('PDF compress error', { error: errorMessage, stack: err.stack });
      
      if (jobTracker) {
        await updateJobFailed(jobTracker.jobId, errorMessage);
      }

      return createErrorResponse("PDF_COMPRESS_500", errorMessage, 500, requestId);
    }
  });
}
