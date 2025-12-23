import { NextRequest, NextResponse } from 'next/server';
import { convertImage as convertImageAction } from '@/lib/image-actions';
import { withLogging, createErrorResponse } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const formData = await req.formData();
      const result = await convertImageAction(null as any, formData as FormData);
      return NextResponse.json(result);
    } catch (err: any) {
      logger.error('Image convert error', { error: err.message, stack: err.stack });
      return createErrorResponse("IMG_CONVERT_500", "Convert failed", 500, requestId);
    }
  });
}
