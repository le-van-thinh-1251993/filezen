import { NextRequest, NextResponse } from "next/server";
import { PDFDocument, degrees } from "pdf-lib";
import { withLogging, createErrorResponse } from "@/lib/middleware";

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

      // 5. Save PDF
      const pdfBytes = await pdfDoc.save();

      // 6. Return file directly instead of saving to temp (Vercel serverless doesn't persist temp files)
      const baseFileName = file.name.replace(/\.pdf$/i, '').replace(/[^a-zA-Z0-9_-]/g, '_');
      const fileName = `${baseFileName}_rotated_${rotationAngle}deg.pdf`;

      // Convert Uint8Array to Buffer for NextResponse
      const pdfBuffer = Buffer.from(pdfBytes);

      return new NextResponse(pdfBuffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        },
      });

    } catch (error: any) {
      logger.error("Rotate PDF Error", { error: error.message, stack: error.stack });
      return createErrorResponse("PDF_EDIT_500", "Failed to rotate PDF", 500, requestId);
    }
  });
}