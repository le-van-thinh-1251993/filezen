import { pdfToWordAction } from "@/lib/pdf-to-word-actions";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await pdfToWordAction(null, formData);
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { success: false, error: "Failed to process request." },
      { status: 500 }
    );
  }
}
