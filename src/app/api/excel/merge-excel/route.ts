import { mergeExcelAction } from "@/lib/merge-excel-actions";

export async function POST(request: Request) {
  const formData = await request.formData();
  const result = await mergeExcelAction(null, formData);
  return Response.json(result);
}
