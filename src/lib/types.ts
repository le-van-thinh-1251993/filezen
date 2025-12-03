import { LucideIcon } from "lucide-react";

export type ToolCategory = "PDF" | "Image" | "Text" | "Templates";

export interface Tool {
  slug: string;
  title: string;
  description: string;
  Icon: LucideIcon;
  category: ToolCategory;
  isPremium?: boolean;
  component: React.FC;
}

export interface ToolActionResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  fileName?: string;
  fileType?: string;
}

export interface FileWithPreview extends File {
  preview: string;
}

export type ProcessingLevel = "low" | "medium" | "high";