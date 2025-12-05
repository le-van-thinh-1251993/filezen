import { NextRequest, NextResponse } from 'next/server';
import { convertFromWord } from '@/lib/word-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await convertFromWord(formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Word convert error', err);
    return NextResponse.json({ success: false, message: 'Word conversion failed.' }, { status: 500 });
  }
}
