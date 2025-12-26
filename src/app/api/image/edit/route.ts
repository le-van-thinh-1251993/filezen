import { NextRequest, NextResponse } from 'next/server';
import { editImage as editImageAction } from '@/lib/image-actions';
import { withLogging, createErrorResponse } from '@/lib/middleware';
import { requireSession } from '@/lib/role-guard';
import { createJobTracker, updateJobSuccess, updateJobFailed, uploadJobResult } from '@/lib/job-tracker';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    const auth = await requireSession(request);
    const userId = auth.ok ? (auth.session.userId || auth.session.user?.id) : null;
    let jobTracker: Awaited<ReturnType<typeof createJobTracker>> | null = null;

    try {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const rotate = (formData.get("rotate") as string | null) ?? null;
      const flip = (formData.get("flip") as string | null) ?? null;
      const grayscale = (formData.get("grayscale") as string | null) ?? null;

      jobTracker = await createJobTracker({
        userId: userId ?? null,
        tool: "image-edit",
        file: file || undefined,
        params: { rotate, flip, grayscale },
      });

      const result = await editImageAction(null as any, formData as FormData);

      if (result.success && jobTracker) {
        if (result.downloadUrl) {
          try {
            const fileName = result.downloadUrl.replace('/api/download/', '');
            const filePath = path.join(process.cwd(), 'temp', fileName);
            const fileBuffer = await fs.readFile(filePath);
            const resultKey = await uploadJobResult(jobTracker.jobId, fileBuffer, 'image/png');
            await updateJobSuccess(jobTracker.jobId, resultKey);
          } catch (uploadError) {
            logger.warn('Failed to upload result to S3', { error: uploadError });
            await updateJobSuccess(jobTracker.jobId, null);
          }
        } else {
          await updateJobSuccess(jobTracker.jobId, null);
        }
      } else if (!result.success && jobTracker) {
        await updateJobFailed(jobTracker.jobId, result.error || 'Edit failed.');
      }

      return NextResponse.json({ ...result, jobId: jobTracker?.jobId, requestId });
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : 'Edit failed.';
      logger.error('Image edit error', { error: errorMessage, stack: err.stack });
      
      if (jobTracker) {
        await updateJobFailed(jobTracker.jobId, errorMessage);
      }

      return createErrorResponse("IMG_EDIT_500", errorMessage, 500, requestId);
    }
  });
}
