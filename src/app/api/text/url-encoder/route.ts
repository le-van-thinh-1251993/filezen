import { urlEncoderAction } from "@/lib/url-encoder-actions";

export async function POST(request: Request) {
  const formData = await request.formData();
  const result = await urlEncoderAction(null, formData);
  return Response.json(result);
}
