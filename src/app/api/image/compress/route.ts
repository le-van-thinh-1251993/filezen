import { NextRequest, NextResponse } from 'next/server';
import { compressImage as compressImageAction } from '@/lib/image-actions';
import { withLogging, createErrorResponse } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const formData = await req.formData();
      const result = await compressImageAction(null as any, formData as FormData);
      return NextResponse.json(result);
    } catch (err: any) {
      logger.error('Image compress error', { error: err.message, stack: err.stack });
      return createErrorResponse("IMG_COMPRESS_500", "Compression failed", 500, requestId);
    }
  });
}
