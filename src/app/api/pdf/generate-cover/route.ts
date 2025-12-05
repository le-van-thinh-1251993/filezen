import { NextRequest, NextResponse } from 'next/server';
import { generateCoverLetter as generateCoverAction } from '@/lib/pdf-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await generateCoverAction(null as any, formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Generate cover error', err);
    return NextResponse.json({ success: false, error: 'Generation failed.' }, { status: 500 });
  }
}
