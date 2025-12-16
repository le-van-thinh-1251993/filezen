import path from "path";
import { promises as fs } from "fs";
import { NextRequest, NextResponse } from "next/server";
import { sanitizeFilename } from "@/lib/validation";
import { withLogging, createErrorResponse } from "@/lib/middleware";

const TEMP_DIR = path.join(process.cwd(), "temp");
const SAFE_NAME_REGEX = /^[a-zA-Z0-9._-]+\.(pdf|txt|docx|csv|png|jpg|jpeg|webp)$/i;

export async function GET(req: NextRequest, context: { params: any }) {
  return withLogging<any>(req, async (req, { requestId }) => {
    try {
      const rawParams = context?.params;
      const resolved = typeof rawParams?.then === "function" ? await rawParams : rawParams;
      const { file } = resolved as { file: string };

      // Chặn path traversal và tên tệp bất thường
      const sanitized = sanitizeFilename(file);
      if (sanitized !== file || !SAFE_NAME_REGEX.test(sanitized)) {
        return createErrorResponse("DL_001", "Invalid file name", 400, requestId);
      }

      const filePath = path.resolve(TEMP_DIR, sanitized);
      if (!filePath.startsWith(path.resolve(TEMP_DIR))) {
        return createErrorResponse("DL_002", "Invalid file path", 400, requestId);
      }

      const data = await fs.readFile(filePath);

      const ext = path.extname(sanitized).toLowerCase();
      const contentType =
        ext === ".pdf"
          ? "application/pdf"
          : ext === ".txt"
            ? "text/plain"
            : ext === ".csv"
              ? "text/csv"
              : "application/octet-stream";

      return new Response(data, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Content-Disposition": `attachment; filename="${sanitized}"`,
        },
      });
    } catch (err: any) {
      return createErrorResponse("DL_404", "File not found", 404, req.headers.get('x-request-id') || 'unknown');
    }
  });
}
