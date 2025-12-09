// src/app/api/pdf/generate-cover/route.ts
import { NextRequest, NextResponse } from 'next/server';
import { generateCoverLetter } from '@/lib/cover-letter-actions'; // ✅ ĐÚNG file

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    console.log("[cover-letter] request", {
      name: formData.get("name"),
      position: formData.get("position"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      company: formData.get("company"),
      contentLength: (formData.get("content") as string | null)?.length ?? 0,
    });
    const result = await generateCoverLetter(formData);
    return NextResponse.json(result);
  } catch (err) {
    console.error('Generate cover error', err);
    return NextResponse.json({ 
      success: false, 
      error: 'Generation failed.' 
    }, { status: 500 });
  }
}