import { NextRequest, NextResponse } from 'next/server';
import { editImage as editImageAction } from '@/lib/image-actions';
import { withLogging, createErrorResponse } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const formData = await req.formData();
      const result = await editImageAction(null as any, formData as FormData);
      return NextResponse.json(result);
    } catch (err: any) {
      logger.error('Image edit error', { error: err.message, stack: err.stack });
      return createErrorResponse("IMG_EDIT_500", "Edit failed", 500, requestId);
    }
  });
}
