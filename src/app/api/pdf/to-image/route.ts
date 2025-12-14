import { pdfToImageAction } from "@/lib/pdf-to-image-actions";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await pdfToImageAction(null, formData);
    return Response.json(result, {
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("PDF to Image API error:", error);
    return Response.json(
      { success: false, error: error instanceof Error ? error.message : "Failed to process request." },
      { 
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
}
