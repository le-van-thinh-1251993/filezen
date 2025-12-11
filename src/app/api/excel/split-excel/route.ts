import { NextRequest, NextResponse } from "next/server";
import { splitExcelAction } from "@/lib/split-excel-actions";

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const result = await splitExcelAction(null, formData);
  return NextResponse.json(result);
}
