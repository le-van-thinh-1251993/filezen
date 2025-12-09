"use server";

import { ActionState } from "@/types/actions";
import { z } from "zod";
import { PDFDocument } from "pdf-lib";

export async function beautifyJson(prevState: any, formData: FormData): Promise<ActionState> {
  try {
    const text = formData.get("text") as string;
    if (!text) return { success: false, error: "No text provided." };
    const pretty = JSON.stringify(JSON.parse(text), null, 2);
    const downloadUrl = `data:application/json;base64,${Buffer.from(pretty, "utf-8").toString("base64")}`;
    return { success: true, result: pretty, downloadUrl, fileName: "beautified.json" };
  } catch {
    return { success: false, error: "Invalid JSON." };
  }
}

export async function handleBase64(prevState: any, formData: FormData): Promise<ActionState> {
  try {
    const text = formData.get("text") as string;
    const action = formData.get("action") as "encode" | "decode";
    if (!text || !action) return { success: false, error: "Missing inputs." };
    const result = action === "encode"
      ? Buffer.from(text).toString("base64")
      : Buffer.from(text, "base64").toString("utf-8");

    const isEncode = action === "encode";
    const mime = isEncode ? "text/plain" : "text/plain";
    const fileName = isEncode ? "encoded.txt" : "decoded.txt";
    const downloadUrl = `data:${mime};base64,${Buffer.from(result, "utf-8").toString("base64")}`;

    return { success: true, result, downloadUrl, fileName };
  } catch {
    return { success: false, error: "Failed to process base64." };
  }
}

const coverLetterSchema = z.object({
  name: z.string().min(1, "Name is required."),
  role: z.string().min(1, "Role is required."),
  company: z.string().min(1, "Company is required."),
  experience: z.string().min(1, "Experience is required."),
});

export async function generateCoverLetter(prevState: any, formData: FormData): Promise<ActionState> {
  const validatedFields = coverLetterSchema.safeParse({
    name: formData.get("name"),
    role: formData.get("role"),
    company: formData.get("company"),
    experience: formData.get("experience"),
  });

  if (!validatedFields.success) {
    return { success: false, error: validatedFields.error.flatten().fieldErrors.name?.[0] || "Please fill all fields." };
  }

  const { name, role, company, experience } = validatedFields.data;
  const content = `Date: ${new Date().toLocaleDateString()}\n\nDear Hiring Manager at ${company},\n\nI am applying for the ${role} position.\n\n${experience}\n\nSincerely,\n${name}`;

  try {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage();
    page.drawText(content, { x: 50, y: page.getHeight() - 50, size: 12 });
    const pdfBytes = await pdfDoc.saveAsBase64({ dataUri: true });
    return { success: true, downloadUrl: pdfBytes, fileName: "cover-letter.pdf" };
  } catch {
    return { success: false, error: "Failed to generate cover letter." };
  }
}
