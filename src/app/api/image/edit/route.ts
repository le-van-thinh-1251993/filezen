import { NextRequest, NextResponse } from 'next/server';
import { editImage as editImageAction } from '@/lib/image-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await editImageAction(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Image edit error', err);
    return NextResponse.json({ success: false, error: 'Edit failed.' }, { status: 500 });
  }
}
