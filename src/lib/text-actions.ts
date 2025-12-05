"use server";

import { ActionState } from "@/types/actions";

export async function beautifyJson(prevState: any, formData: FormData): Promise<ActionState> {
  try {
    const text = formData.get("text") as string;
    if (!text) return { success: false, error: "No text provided." };
    const pretty = JSON.stringify(JSON.parse(text), null, 2);
    return { success: true, result: pretty };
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
    return { success: true, result };
  } catch {
    return { success: false, error: "Failed to process base64." };
  }
}
