// lib/routes-validation.ts
import { toolCategories } from "@/lib/tools-data";

// Danh sách tất cả static tool routes
export const STATIC_TOOL_ROUTES = [
  'image/resize-image',
  'image/convert-image',
  'image/compress-image',
  'image/edit-image',
  'pdf/merge-pdf',
  'pdf/split-pdf',
  'pdf/compress-pdf',
  'pdf/edit-pdf',
  'words/convert-word',
  'words/word-to-text',
  'excel/convert-excel',
  'excel/excel-to-csv',
  'text/base64-text',
  'text/json-text',
  'generator/cover-gene',
  'video/tiktok-downloader'
] as const;

// Danh sách tất cả category routes hợp lệ
export const VALID_CATEGORY_ROUTES = toolCategories.map(cat => {
  // Tạo cả singular và plural versions
  const baseId = cat.id.replace('-tools', '');
  return [baseId, `${baseId}s`, cat.id];
}).flat();

// Kiểm tra nếu path là static tool route
export function isStaticToolRoute(path: string): boolean {
  return STATIC_TOOL_ROUTES.some(route => {
    const fullRoute = `tools/${route}`;
    return path === fullRoute || path.startsWith(fullRoute + '/');
  });
}

// Kiểm tra nếu path là valid category route
export function isValidCategoryRoute(category: string): boolean {
  const baseSlug = category.replace(/s$/, '');
  return toolCategories.some(c => {
    return c.id === baseSlug || c.id === `${baseSlug}-tools`;
  });
}