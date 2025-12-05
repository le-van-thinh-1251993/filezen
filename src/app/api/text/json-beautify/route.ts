import { NextRequest, NextResponse } from 'next/server';
import { beautifyJson as beautifyJsonAction } from '@/lib/text-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await beautifyJsonAction(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('JSON beautify error', err);
    return NextResponse.json({ success: false, error: 'Beautify failed.' }, { status: 500 });
  }
}
