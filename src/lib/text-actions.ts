"use server";

import { ActionState } from "@/types/actions";
import { z } from "zod";
import { PDFDocument } from "pdf-lib";

export async function beautifyJson(prevState: any, formData: FormData): Promise<ActionState & { text?: string }> {
  try {
    const text = formData.get("text") as string;
    if (!text) return { success: false, error: "No text provided." };
    
    // Parse JSON to validate syntax
    const parsed = JSON.parse(text);
    const pretty = JSON.stringify(parsed, null, 2);
    return { success: true, text: pretty };
  } catch (error) {
    // Extract detailed error message
    const errorMsg = error instanceof Error ? error.message : "Invalid JSON.";
    
    // Common JSON errors with helpful hints
    let hint = "";
    if (errorMsg.includes("Unexpected token")) {
      hint = "\n\nCommon issues:\n- Missing quotes around keys (use \"key\" not key)\n- Missing commas between items\n- Trailing commas before closing brackets";
    } else if (errorMsg.includes("position")) {
      const match = errorMsg.match(/position (\d+)/);
      if (match) {
        hint = `\n\nError near character position ${match[1]}`;
      }
    }
    
    return { success: false, error: `Invalid JSON: ${errorMsg}${hint}` };
  }
}

export async function handleBase64(prevState: any, formData: FormData): Promise<ActionState & { text?: string }> {
  try {
    const text = formData.get("text") as string;
    const action = formData.get("action") as "encode" | "decode";
    if (!text || !action) return { success: false, error: "Missing inputs." };
    const result = action === "encode"
      ? Buffer.from(text).toString("base64")
      : Buffer.from(text, "base64").toString("utf-8");

    return { success: true, text: result };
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
