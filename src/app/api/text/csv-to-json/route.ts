import { csvToJsonAction } from "@/lib/csv-to-json-actions";

export async function POST(request: Request) {
  const formData = await request.formData();
  const result = await csvToJsonAction(null, formData);
  return Response.json(result);
}
