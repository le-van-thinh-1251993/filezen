import { NextRequest, NextResponse } from "next/server";
import { PDFDocument } from "pdf-lib";
import sharp from "sharp";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];

    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No images uploaded." },
        { status: 400 }
      );
    }

    // Validate all files are images
    const validImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    const invalidFiles = files.filter(f => !validImageTypes.includes(f.type));

    if (invalidFiles.length > 0) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid file type(s): ${invalidFiles.map(f => f.name).join(", ")}. Only JPG, PNG, and WebP are supported.`
        },
        { status: 400 }
      );
    }

    // Create PDF document
    const pdfDoc = await PDFDocument.create();

    // Add each image as a new page
    for (const file of files) {
      const imageBytes = await file.arrayBuffer();
      const imageBuffer = Buffer.from(imageBytes);

      let image;

      // Embed image based on type
      if (file.type === "image/jpeg" || file.type === "image/jpg") {
        image = await pdfDoc.embedJpg(imageBuffer);
      } else if (file.type === "image/png") {
        image = await pdfDoc.embedPng(imageBuffer);
      } else {
        // For WebP or others, convert to PNG first using sharp
        const pngBuffer = await sharp(imageBuffer).png().toBuffer();
        image = await pdfDoc.embedPng(pngBuffer);
      }

      // Create page with image dimensions
      const { width, height } = image.scale(1);
      const page = pdfDoc.addPage([width, height]);

      // Draw image to fill entire page
      page.drawImage(image, {
        x: 0,
        y: 0,
        width: width,
        height: height,
      });
    }

    // Save PDF
    const pdfBytes = await pdfDoc.save();

    // Return file directly instead of saving to temp (Vercel serverless doesn't persist temp files)
    const baseFileName = files.length > 0
      ? files[0].name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9_-]/g, '_')
      : 'images';
    const fileName = `${baseFileName}_to_pdf_${files.length}pages.pdf`;

    // Convert Uint8Array to Buffer for NextResponse
    const pdfBuffer = Buffer.from(pdfBytes);

    return new NextResponse(pdfBuffer, {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
      },
    });
  } catch (err: any) {
    console.error("Image to PDF error", err);
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to convert images to PDF." },
      { status: 500 }
    );
  }
}
