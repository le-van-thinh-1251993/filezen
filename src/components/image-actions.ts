"use server";

import sharp from "sharp";
import { ToolActionResponse } from "@/lib/types";
import { z } from "zod";
import { zodfd } from "zod-form-data";

function handleActionError(error: unknown): ToolActionResponse<any> {
  if (error instanceof z.ZodError) {
    // zod exposes validation issues in `issues`.
    return { success: false, message: `Invalid input: ${error.issues.map((e: any) => e.message).join(', ')}` };
  }
  console.error("Image action failed:", error);
  return { success: false, message: "An unexpected error occurred during processing." };
}

const imageActionSchema = zodfd.formData({
  files: zodfd.file(),
});

const convertSchema = (imageActionSchema as any).extend({
  format: z.enum(["png", "jpg", "webp"]),
});

export async function convertImage(formData: FormData): Promise<ToolActionResponse<{ downloadUrl: string }>> {
  try {
    const { files: file, format } = convertSchema.parse(formData);
    const inputBuffer = Buffer.from(await file.arrayBuffer());

    const outputBuffer = await sharp(inputBuffer).toFormat(format).toBuffer();
    const downloadUrl = `data:image/${format};base64,${outputBuffer.toString("base64")}`;

    return { success: true, message: "Image converted successfully!", data: { downloadUrl }, fileName: `converted.${format}` };
  } catch (error) {
    return handleActionError(error);
  }
}

const resizeSchema = (imageActionSchema as any).extend({
  width: zodfd.numeric(z.number().int().positive("Width must be a positive number.")),
  height: zodfd.numeric(z.number().int().positive("Height must be a positive number.")),
});

export async function resizeImage(formData: FormData): Promise<ToolActionResponse<{ downloadUrl: string }>> {
  try {
    const { files: file, width, height } = resizeSchema.parse(formData);
    const inputBuffer = Buffer.from(await file.arrayBuffer());

    const metadata = await sharp(inputBuffer).metadata();
    const format = metadata.format as keyof sharp.FormatEnum | undefined;

    if (!format) {
      return { success: false, message: "Could not determine image format." };
    }

    const outputBuffer = await sharp(inputBuffer).resize(width, height).toBuffer();

    const downloadUrl = `data:image/${format};base64,${outputBuffer.toString("base64")}`;

    return { success: true, message: "Image resized successfully!", data: { downloadUrl }, fileName: `resized.${format}` };
  } catch (error) {
    return handleActionError(error);
  }
}