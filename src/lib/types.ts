import { LucideIcon } from "lucide-react";

// Kiểu dữ liệu chung cho kết quả trả về của tất cả các Server Actions
export type ActionResult = {
  success: boolean;
  error?: string | null;
  downloadUrl?: string | null;
  newFileName?: string | null;
};

export type ToolCategoryName = "PDF" | "Image" | "Text" | "Templates";

export type ToolItem = {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  isPremium?: boolean;
  description?: string;
  badge?: string;
  isNew?: boolean;
};

export type ToolCategory = {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  color?: string;
  tools: ToolItem[];
};

export interface Tool {
  slug: string;
  title: string;
  description: string;
  Icon: LucideIcon;
  category: ToolCategoryName;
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