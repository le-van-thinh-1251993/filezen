import { NextRequest, NextResponse } from 'next/server';
import { convertImage as convertImageAction } from '@/lib/image-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await convertImageAction(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Image convert error', err);
    return NextResponse.json({ success: false, error: 'Convert failed.' }, { status: 500 });
  }
}
