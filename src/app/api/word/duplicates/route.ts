import { NextRequest, NextResponse } from 'next/server';
import { findDuplicates } from '@/lib/duplicate-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await findDuplicates(formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Duplicate detection error', err);
    return NextResponse.json({ success: false, message: 'Duplicate detection failed.' }, { status: 500 });
  }
}
