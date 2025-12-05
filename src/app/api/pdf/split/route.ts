import { NextRequest, NextResponse } from 'next/server';
import { splitPdf as splitPdfAction } from '@/lib/pdf-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await splitPdfAction(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('PDF split error', err);
    return NextResponse.json({ success: false, error: 'Split failed.' }, { status: 500 });
  }
}
