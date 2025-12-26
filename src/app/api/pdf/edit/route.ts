import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, degrees } from "pdf-lib";
import { withLogging, createErrorResponse } from "@/lib/middleware";
import { requireSession } from "@/lib/role-guard";
import { createJobTracker, updateJobSuccess, updateJobFailed, uploadJobResult } from "@/lib/job-tracker";

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    const auth = await requireSession(request);
    const userId = auth.ok ? (auth.session.userId || auth.session.user?.id) : null;
    let jobTracker: Awaited<ReturnType<typeof createJobTracker>> | null = null;

    try {
      const formData = await request.formData();
      const files = formData.getAll("files") as File[];
      const rotationStr = formData.get("rotation") as string; 
      const rotationAngle = rotationStr ? parseInt(rotationStr) : 90;

      if (files.length === 0) {
        return createErrorResponse("PDF_EDIT_001", "Please upload a PDF file", 400, requestId);
      }

      const file = files[0];
      jobTracker = await createJobTracker({
        userId: userId ?? null,
        tool: "pdf-edit",
        file,
        params: { rotation: rotationAngle },
      });

      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      
      const pages = pdfDoc.getPages();
      pages.forEach((page) => {
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees(currentRotation + rotationAngle));
      });

      const pdfBytes = await pdfDoc.save();
      const pdfBuffer = Buffer.from(pdfBytes);

      // Upload result to S3
      let resultKey: string | null = null;
      if (jobTracker) {
        resultKey = await uploadJobResult(jobTracker.jobId, pdfBuffer, "application/pdf");
        await updateJobSuccess(jobTracker.jobId, resultKey);
      }

      const baseFileName = file.name.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `${baseFileName}_rotated_${rotationAngle}deg.pdf`;

      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        },
      });

    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : "Failed to rotate PDF";
      logger.error("Rotate PDF Error", { error: errorMessage, stack: error.stack });
      
      if (jobTracker) {
        await updateJobFailed(jobTracker.jobId, errorMessage);
      }

      return createErrorResponse("PDF_EDIT_500", errorMessage, 500, requestId);
    }
  });
}