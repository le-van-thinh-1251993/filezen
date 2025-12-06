import { NextRequest, NextResponse } from 'next/server';
import { compressPdfAction } from '@/lib/pdf-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await compressPdfAction(null, formData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('PDF compress error', err);
    return NextResponse.json({ success: false, error: 'Compress failed.' }, { status: 500 });
  }
}
