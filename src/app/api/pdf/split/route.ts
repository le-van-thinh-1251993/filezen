import { NextRequest, NextResponse } from "next/server";
import { splitPdfAction } from "@/lib/pdf-actions";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    // Gọi action với `prevState` là null và `formData`
    const result = await splitPdfAction(null, formData);
    return NextResponse.json(result);
  } catch (err) {
    console.error("Split PDF error", err);
    return NextResponse.json(
      { success: false, error: "Split failed. Please check your file and page range." },
      { status: 500 }
    );
  }
}