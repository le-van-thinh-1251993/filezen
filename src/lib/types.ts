import { LucideIcon } from "lucide-react";

// Kiểu dữ liệu chung cho kết quả trả về của tất cả các Server Actions
export type ActionResult = {
  success: boolean;
  error?: string | null;
  downloadUrl?: string | null;
  newFileName?: string | null;
  text?: string; // For Word to Text preview
};

export type ToolCategoryName = "PDF" | "Image" | "Text" | "Templates";

export type ToolItem = {
  name: string;
  /** Optional i18n key for the tool's display name (e.g. "tools.pdf.split.title") */
  nameKey?: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  isPremium?: boolean;
  isNew?: boolean;
  /** Optional i18n key for the tool's description (e.g. "tools.pdf.split.description") */
  description?: string;
  descriptionKey?: string;
  badge?: string;
  /** ISO date string (YYYY-MM-DD) when tool was created. Badge shows for 30 days. */
  createdAt?: string;
};

export type ToolCategory = {
  id: string;
  /** Optional i18n key for the category name (e.g. "category.pdf") */
  nameKey?: string;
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