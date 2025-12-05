import { NextRequest, NextResponse } from 'next/server';
import { convertFromExcel } from '@/lib/excel-actions';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const result = await convertFromExcel(formData as FormData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Excel convert error', err);
    return NextResponse.json({ success: false, message: 'Excel conversion failed.' }, { status: 500 });
  }
}
