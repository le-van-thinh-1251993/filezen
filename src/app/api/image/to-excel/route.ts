import { imageToExcelAction } from "@/lib/image-to-excel-actions";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await imageToExcelAction(null, formData);
    return Response.json(result);
  } catch {
    return Response.json(
      { success: false, error: "Failed to process request." },
      { status: 500 }
    );
  }
}
