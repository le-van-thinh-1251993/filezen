/**
 * API Input Validation Schemas
 * Stage 5: Security & Validation
 */

import { z } from 'zod';

/**
 * Common validation patterns
 */
export const uuidSchema = z.string().uuid('Invalid UUID format');
export const emailSchema = z.string().email('Invalid email format').max(255);
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password too long');

/**
 * Auth API Schemas
 */
export const registerSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
  locale: z.string().optional().default('vi'),
});

export const loginSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
});

/**
 * Upload API Schemas
 */
export const uploadRequestSchema = z.object({
  mime: z.string().min(1, 'MIME type required').max(255),
  size: z.number().int().positive().max(20 * 1024 * 1024, 'File size exceeds 20MB'),
});

export const verifyUploadSchema = z.object({
  fileId: uuidSchema,
});

/**
 * Job API Schemas
 */
const allowedTools = [
  'pdf-merge',
  'pdf-split',
  'pdf-compress',
  'pdf-edit',
  'image-compress',
  'image-resize',
  'image-convert',
  'image-edit',
  'excel-convert',
  'word-convert',
  'text-base64',
  'text-json-beautify',
] as const;

export const createJobSchema = z.object({
  fileId: uuidSchema,
  tool: z.enum(allowedTools, { message: 'Invalid tool' }),
  params: z.record(z.string(), z.any()).optional().default({}),
});

export const getJobSchema = z.object({
  id: uuidSchema,
});

/**
 * Admin API Schemas
 */
export const cleanupSchema = z.object({
  olderThanHours: z.number().int().positive().optional().default(24),
});

/**
 * Monitoring API Schemas
 */
export const queueStatsSchema = z.object({
  priority: z.enum(['high', 'low', 'all']).optional().default('all'),
});

/**
 * Tool-specific param schemas
 */
export const pdfSplitParamsSchema = z.object({
  pageRange: z.string().regex(/^(\d+(-\d+)?)(,\s*\d+(-\d+)?)*$/, 'Invalid page range format'),
});

export const pdfCompressParamsSchema = z.object({
  quality: z.enum(['low', 'medium', 'high']).default('medium'),
});

export const imageResizeParamsSchema = z.object({
  width: z.number().int().positive().max(10000),
  height: z.number().int().positive().max(10000),
  maintainRatio: z.boolean().optional().default(true),
});

export const imageConvertParamsSchema = z.object({
  format: z.enum(['jpg', 'png', 'webp']),
});

export const imageCompressParamsSchema = z.object({
  quality: z.number().int().min(1).max(100).default(80),
});

/**
 * Sanitization helpers
 */

/**
 * Sanitize filename to prevent directory traversal
 */
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-zA-Z0-9._-]/g, '_') // Replace special chars with underscore
    .replace(/\.{2,}/g, '_') // Prevent .. attacks
    .slice(0, 255); // Limit length
}

/**
 * Validate MIME type against whitelist
 */
export function validateMimeType(mime: string): boolean {
  const allowed = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/webp',
    'image/gif',
    'text/plain',
    'application/json',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', // .docx
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
    'application/vnd.ms-excel', // .xls
    'text/csv', // .csv
  ];

  return allowed.some((pattern) => {
    if (pattern.endsWith('/*')) {
      return mime.startsWith(pattern.slice(0, -1));
    }
    return mime === pattern;
  });
}

/**
 * Sanitize URL to prevent SSRF
 */
export function sanitizeUrl(url: string): string | null {
  try {
    const parsed = new URL(url);

    // Only allow http/https
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return null;
    }

    // Block private IPs
    const hostname = parsed.hostname.toLowerCase();
    const privatePatterns = [
      /^localhost$/i,
      /^127\./,
      /^10\./,
      /^172\.(1[6-9]|2[0-9]|3[01])\./,
      /^192\.168\./,
      /^169\.254\./, // Link-local
      /^::1$/, // IPv6 localhost
      /^fe80:/i, // IPv6 link-local
    ];

    if (privatePatterns.some((pattern) => pattern.test(hostname))) {
      return null;
    }

    return url;
  } catch {
    return null;
  }
}

/**
 * Validate and parse JSON safely
 */
export function parseJsonSafely<T = any>(json: string): T | null {
  try {
    return JSON.parse(json) as T;
  } catch {
    return null;
  }
}

/**
 * Sanitize HTML/script tags from input
 */
export function sanitizeText(text: string): string {
  return text
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<[^>]+>/g, '')
    .trim();
}

/**
 * Validate params against tool-specific schema
 */
export function validateToolParams(tool: string, params: any): { success: boolean; data?: any; error?: string } {
  try {
    switch (tool) {
      case 'pdf-split':
        return { success: true, data: pdfSplitParamsSchema.parse(params) };
      case 'pdf-compress':
        return { success: true, data: pdfCompressParamsSchema.parse(params) };
      case 'image-resize':
        return { success: true, data: imageResizeParamsSchema.parse(params) };
      case 'image-convert':
        return { success: true, data: imageConvertParamsSchema.parse(params) };
      case 'image-compress':
        return { success: true, data: imageCompressParamsSchema.parse(params) };
      default:
        // No specific schema, allow any params
        return { success: true, data: params };
    }
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}
