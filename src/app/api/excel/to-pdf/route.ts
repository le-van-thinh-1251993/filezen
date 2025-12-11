import { excelToPdfAction } from "@/lib/excel-to-pdf-actions";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await excelToPdfAction(null, formData);
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { success: false, error: "Failed to process request." },
      { status: 500 }
    );
  }
}
