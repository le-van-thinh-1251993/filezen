import { NextRequest, NextResponse } from 'next/server';
import { beautifyJson as beautifyJsonAction } from '@/lib/text-actions';
import { withLogging, createErrorResponse } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const formData = await req.formData();
      const result = await beautifyJsonAction(null as any, formData as FormData);
      return NextResponse.json(result);
    } catch (err: any) {
      logger.error('JSON beautify error', { error: err.message, stack: err.stack });
      return createErrorResponse("JSON_BEAUTIFY_500", "Beautify failed", 500, requestId);
    }
  });
}
