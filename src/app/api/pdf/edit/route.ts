import { NextRequest, NextResponse } from 'next/server';
import { editPdf as editPdfAction } from '@/lib/pdf-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await editPdfAction(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('PDF edit error', err);
    return NextResponse.json({ success: false, error: 'Edit failed.' }, { status: 500 });
  }
}
