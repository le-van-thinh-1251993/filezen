import { NextRequest, NextResponse } from "next/server";
import { excelToHtmlAction } from "@/lib/excel-to-html-actions";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const result = await excelToHtmlAction(null, formData);
  return NextResponse.json(result);
}
