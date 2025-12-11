"use server";

import { ActionState } from "@/types/actions";
import QRCode from "qrcode";

export async function qrCodeGeneratorAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    const text = formData.get("text") as string;
    const size = parseInt(formData.get("size") as string) || 300;
    const errorCorrection =
      (formData.get("errorCorrection") as "L" | "M" | "Q" | "H") || "M";

    if (!text) {
      return {
        success: false,
        error: "Please enter text to generate QR code",
      };
    }

    // Generate QR code as data URL
    const qrCodeDataUrl = await QRCode.toDataURL(text, {
      width: size,
      margin: 2,
      errorCorrectionLevel: errorCorrection,
      color: {
        dark: "#000000",
        light: "#FFFFFF",
      },
    });

    // Return as result for client-side handling
    return {
      success: true,
      result: JSON.stringify({
        qrCode: qrCodeDataUrl,
        text,
        size,
      }),
    };
  } catch (error) {
    console.error("QR code generation error:", error);
    return {
      success: false,
      error: "Failed to generate QR code",
    };
  }
}
