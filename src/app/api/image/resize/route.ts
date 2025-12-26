import { NextRequest, NextResponse } from 'next/server';
import { resizeImage as resizeImageAction } from '@/lib/image-actions';
import { requireSession } from '@/lib/role-guard';
import { createJobTracker, updateJobSuccess, updateJobFailed, uploadJobResult } from '@/lib/job-tracker';
import { withLogging } from '@/lib/middleware';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (request, { requestId, logger }) => {
    // Optional authentication
    const auth = await requireSession(request);
    const userId = auth.ok ? (auth.session.userId || auth.session.user?.id) : null;

    let jobTracker: Awaited<ReturnType<typeof createJobTracker>> | null = null;

    try {
      const formData = await request.formData();
      const file = formData.get("file") as File | null;
      const width = (formData.get("width") as string | null) ?? null;
      const height = (formData.get("height") as string | null) ?? null;

      // Create job tracker
      jobTracker = await createJobTracker({
        userId: userId ?? null,
        tool: "image-resize",
        file: file || undefined,
        params: { width, height },
      });

      // Server Action thường có tham số đầu tiên là prevState.
      // Khi gọi từ API Route, ta truyền null (hoặc undefined) cho nó là được.
      const result = await resizeImageAction(null, formData);

      if (result.success && jobTracker) {
        // If result has downloadUrl, upload to S3
        if (result.downloadUrl) {
          try {
            // Extract filename from downloadUrl (e.g., /api/download/filename.png)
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
        await updateJobFailed(jobTracker.jobId, result.error || 'Resize failed.');
      }

      return NextResponse.json({ ...result, jobId: jobTracker?.jobId, requestId });
    } catch (err: any) {
      const errorMessage = err instanceof Error ? err.message : 'Resize failed.';
      logger.error('Image resize error', { error: errorMessage });
      
      if (jobTracker) {
        await updateJobFailed(jobTracker.jobId, errorMessage);
      }

      return NextResponse.json(
        { success: false, error: errorMessage, jobId: jobTracker?.jobId, requestId }, 
        { status: 500 }
      );
    }
  });
}