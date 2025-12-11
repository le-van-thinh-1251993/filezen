import { qrCodeGeneratorAction } from "@/lib/qr-code-actions";

export async function POST(request: Request) {
  const formData = await request.formData();
  const result = await qrCodeGeneratorAction(null, formData);
  return Response.json(result);
}
