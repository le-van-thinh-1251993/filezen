import { wordToHtmlAction } from "@/lib/word-to-html-actions";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const result = await wordToHtmlAction(null, formData);
    return Response.json(result);
  } catch (error) {
    return Response.json(
      { success: false, error: "Failed to process request." },
      { status: 500 }
    );
  }
}
