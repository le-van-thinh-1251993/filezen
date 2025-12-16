import { NextRequest, NextResponse } from 'next/server';
import { compressPdfAction } from '@/lib/pdf-actions';
import { withLogging, createErrorResponse } from '@/lib/middleware';

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      const formData = await req.formData();
      const result = await compressPdfAction(null, formData);
      return NextResponse.json(result);
    } catch (err: any) {
      logger.error('PDF compress error', { error: err.message, stack: err.stack });
      return createErrorResponse("PDF_COMPRESS_500", "Compress failed", 500, requestId);
    }
  });
}
