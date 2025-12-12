import path from "path";
import { promises as fs } from "fs";
import { NextResponse } from "next/server";
import { sanitizeFilename } from "@/lib/validation";

const TEMP_DIR = path.join(process.cwd(), "temp");
const SAFE_NAME_REGEX = /^[a-zA-Z0-9._-]+\.(pdf|txt|docx|csv|png|jpg|jpeg|webp)$/i;

export async function GET(req: Request, context: { params: any }) {
  try {
    const rawParams = context?.params;
    const resolved = typeof rawParams?.then === "function" ? await rawParams : rawParams;
    const { file } = resolved as { file: string };

    // Chặn path traversal và tên tệp bất thường
    const sanitized = sanitizeFilename(file);
    if (sanitized !== file || !SAFE_NAME_REGEX.test(sanitized)) {
      return NextResponse.json({ success: false, error: "Invalid file name." }, { status: 400 });
    }

    const filePath = path.resolve(TEMP_DIR, sanitized);
    if (!filePath.startsWith(path.resolve(TEMP_DIR))) {
      return NextResponse.json({ success: false, error: "Invalid file path." }, { status: 400 });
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
  } catch (err) {
    console.error("Download error", err);
    return NextResponse.json({ success: false, error: "File not found." }, { status: 404 });
  }
}
