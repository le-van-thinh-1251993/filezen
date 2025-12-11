import { excelToJsonAction } from "@/lib/excel-to-json-actions";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await excelToJsonAction(null, formData);
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { success: false, error: "Failed to process request." },
      { status: 500 }
    );
  }
}
