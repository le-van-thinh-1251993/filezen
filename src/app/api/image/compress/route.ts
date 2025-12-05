import { NextRequest, NextResponse } from 'next/server';
import { compressImage as compressImageAction } from '@/lib/image-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await compressImageAction(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Image compress error', err);
    return NextResponse.json({ success: false, error: 'Compression failed.' }, { status: 500 });
  }
}
