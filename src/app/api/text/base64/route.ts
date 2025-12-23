import { NextRequest, NextResponse } from 'next/server';
import { handleBase64 as handleBase64Action } from '@/lib/text-actions';
import { withLogging, createErrorResponse } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const formData = await req.formData();
      const result = await handleBase64Action(null as any, formData as FormData);
      return NextResponse.json(result);
    } catch (err: any) {
      logger.error('Base64 error', { error: err.message, stack: err.stack });
      return createErrorResponse("BASE64_500", "Processing failed", 500, requestId);
    }
  });
}
