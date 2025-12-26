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
      const files = formData.getAll('files') as File[];
      const fileList = files.length > 0 ? files : (formData.get('files') ? [formData.get('files')] : []);

      if (fileList.length < 2) {
        return createErrorResponse("PDF_MERGE_001", "Please upload at least two PDF files", 400, requestId);
      }

      // Use first file for job tracking
      const firstFile = fileList[0] instanceof File ? fileList[0] : null;
      jobTracker = await createJobTracker({
        userId: userId ?? null,
        tool: "pdf-merge",
        file: firstFile || undefined,
        params: { fileCount: fileList.length },
      });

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
      const pdfBuffer = Buffer.from(mergedPdfBytes);

      // Upload result to S3
      let resultKey: string | null = null;
      if (jobTracker) {
        resultKey = await uploadJobResult(jobTracker.jobId, pdfBuffer, "application/pdf");
        await updateJobSuccess(jobTracker.jobId, resultKey);
      }

      const baseFileName = fileList.length > 0 && fileList[0] instanceof File 
        ? fileList[0].name.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_')
        : 'merged';
      const fileName = `${baseFileName}_merged_${fileList.length}files.pdf`;
      
      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        },
      });
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : "Merge failed. Check your files";
      logger.error('Merge PDF error', { error: errorMessage, stack: err.stack });
      
      if (jobTracker) {
        await updateJobFailed(jobTracker.jobId, errorMessage);
      }

      return createErrorResponse("PDF_MERGE_500", errorMessage, 500, requestId);
    }
  });
}
