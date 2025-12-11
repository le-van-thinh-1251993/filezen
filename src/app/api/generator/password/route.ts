import { passwordGeneratorAction } from "@/lib/password-generator-actions";

export async function POST(request: Request) {
  const formData = await request.formData();
  const result = await passwordGeneratorAction(null, formData);
  return Response.json(result);
}
