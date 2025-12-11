import { loremIpsumGeneratorAction } from "@/lib/lorem-ipsum-actions";

export async function POST(request: Request) {
  const formData = await request.formData();
  const result = await loremIpsumGeneratorAction(null, formData);
  return Response.json(result);
}
