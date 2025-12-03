import { z } from "zod";

export const resizeImageSchema = z.object({
  width: z.coerce.number().min(1, "Width must be at least 1"),
  height: z.coerce.number().min(1, "Height must be at least 1"),
});

export const coverLetterSchema = z.object({
  name: z.string().min(1, "Name is required"),
  role: z.string().min(1, "Role is required"),
  company: z.string().min(1, "Company is required"),
  experience: z.string().min(1, "Experience is required"),
});

export type FormState = {
  success: boolean;
  message: string | null;
  downloadUrl?: string | null;
  pdfUrl?: string | null;
  docxUrl?: string | null;
  result?: string | null;
  issues?: Record<string, string[]> | null;
};

export const initialFormState: FormState = {
  success: false,
  message: null,
};