"use server";

import { ActionState } from "@/types/actions";

export async function urlEncoderAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    const text = formData.get("text") as string;

    if (!text) {
      return {
        success: false,
        error: "Please enter text to encode or decode",
      };
    }

    // Encode URL
    const encoded = encodeURIComponent(text);

    // Try to decode (might fail if text is not valid encoded URL)
    let decoded = "";
    try {
      decoded = decodeURIComponent(text);
    } catch {
      decoded = "Invalid encoded URL";
    }

    return {
      success: true,
      result: JSON.stringify({
        encoded,
        decoded,
      }),
    };
  } catch (error) {
    console.error("URL encoder error:", error);
    return {
      success: false,
      error: "Failed to process URL encoding/decoding",
    };
  }
}
