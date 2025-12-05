import { NextRequest, NextResponse } from 'next/server';
import { handleBase64 as handleBase64Action } from '@/lib/text-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await handleBase64Action(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Base64 error', err);
    return NextResponse.json({ success: false, error: 'Processing failed.' }, { status: 500 });
  }
}
