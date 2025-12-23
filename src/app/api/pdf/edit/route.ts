import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, degrees } from "pdf-lib";
import path from "path";
import { promises as fs } from "fs";
import { withLogging, createErrorResponse } from "@/lib/middleware";

// 1. Cấu hình thư mục lưu file tạm (Temp)
const TEMP_DIR = path.join(process.cwd(), "temp");

async function ensureTempDir() {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
}

function createDownloadUrl(filename: string) {
  return `/api/download/${filename}`;
}

export async function POST(req: NextRequest) {
  return withLogging<any>(req, async (req, { requestId, logger }) => {
    try {
      // 2. Lấy dữ liệu từ Frontend
      const formData = await req.formData();
      const files = formData.getAll("files") as File[];
      // Lấy góc xoay từ input name="rotation" (90, 180, 270)
      const rotationStr = formData.get("rotation") as string; 
      const rotationAngle = rotationStr ? parseInt(rotationStr) : 90;

      if (files.length === 0) {
        return createErrorResponse("PDF_EDIT_001", "Please upload a PDF file", 400, requestId);
      }

      // 3. Đọc file PDF gốc
      const file = files[0];
      const arrayBuffer = await file.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      
      // 4. Thực hiện Xoay tất cả các trang
      const pages = pdfDoc.getPages();
      pages.forEach((page) => {
        const currentRotation = page.getRotation().angle;
        // Xoay thêm một góc tương ứng (cộng dồn vào góc hiện tại)
        page.setRotation(degrees(currentRotation + rotationAngle));
      });

      // 5. Lưu file mới vào thư mục TEMP
      const pdfBytes = await pdfDoc.save();
      await ensureTempDir();

      // Tạo tên file ngẫu nhiên
      const randomId = crypto.randomUUID();
      const outputFilename = `rotated-${randomId}.pdf`;
      const outputPath = path.join(TEMP_DIR, outputFilename);
      
      await fs.writeFile(outputPath, pdfBytes);

      // 6. Trả về link download
      return NextResponse.json({ 
        success: true, 
        downloadUrl: createDownloadUrl(outputFilename),
        requestId
      });

    } catch (error: any) {
      logger.error("Rotate PDF Error", { error: error.message, stack: error.stack });
      return createErrorResponse("PDF_EDIT_500", "Failed to rotate PDF", 500, requestId);
    }
  });
}