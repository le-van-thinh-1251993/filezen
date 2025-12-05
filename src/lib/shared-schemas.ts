import { z } from "zod";

export const ToolActionResponseSchema = z.object({
  success: z.boolean(),
  error: z.string().nullable().optional(),
  downloadUrl: z.string().nullable().optional(),
  result: z.string().nullable().optional(),
  pdfUrl: z.string().nullable().optional(),
  docxUrl: z.string().nullable().optional(),
});

export type ToolActionResponse = z.infer<typeof ToolActionResponseSchema>;

export const MergePdfSchema = z.object({
  files: z.any().optional(), // FormData file entries validated at runtime
});

export const ImageResizeSchema = z.object({
  width: z.string().regex(/^[0-9]+$/).transform((s) => parseInt(s, 10)),
  height: z.string().regex(/^[0-9]+$/).transform((s) => parseInt(s, 10)),
});

export type ImageResizeInput = z.infer<typeof ImageResizeSchema>;
