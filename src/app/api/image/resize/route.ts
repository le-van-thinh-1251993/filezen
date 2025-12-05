import { NextRequest, NextResponse } from 'next/server';
import { resizeImage as resizeImageAction } from '@/lib/image-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await resizeImageAction(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Image resize error', err);
    return NextResponse.json({ success: false, error: 'Resize failed.' }, { status: 500 });
  }
}
