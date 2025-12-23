"use server";

import { ActionState } from "@/types/actions";
import path from "path";
import { promises as fs } from "fs";
import { v4 as uuidv4 } from "uuid";
import JSZip from "jszip";

const TEMP_DIR = path.join(process.cwd(), "temp");

async function ensureTempDir() {
  try {
    await fs.access(TEMP_DIR);
  } catch {
    await fs.mkdir(TEMP_DIR, { recursive: true });
  }
}

/**
 * Convert PDF to images using @pardnchiu/pdf2image (pure JavaScript, no external binaries)
 * Note: Currently not used, kept for potential future use
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function convertPdfToImages(
  pdfBuffer: Buffer,
  format: string,
  quality: number
): Promise<Buffer[]> {
  try {
    // Save PDF to temp file (required by @pardnchiu/pdf2image)
    const tempPdfPath = path.join(TEMP_DIR, `temp_${uuidv4()}.pdf`);
    await fs.writeFile(tempPdfPath, pdfBuffer);
    
    try {
      // Import @pardnchiu/pdf2image
      // @ts-expect-error - No type definitions available
      const { pdf2image } = await import("@pardnchiu/pdf2image");
      
      // Create converter instance
      const converter = new pdf2image({
        filename: "page",
        file: [tempPdfPath],
        scale: 2.0, // High quality (300 DPI)
        type: format === "jpg" || format === "jpeg" ? "jpg" : format === "webp" ? "webp" : "png",
      });
      
      // Convert PDF to images
      const images = await converter.convert();
      
      // Convert data URLs to buffers
      const imageBuffers: Buffer[] = [];
      const sharp = (await import("sharp")).default;
      
      for (const imageDataUrl of images) {
        // Extract base64 data from data URL
        const base64Data = imageDataUrl.split(",")[1];
        const imageBuffer = Buffer.from(base64Data, "base64");
        
        // Process with sharp to apply quality settings
        let finalBuffer: Buffer;
        if (format === "jpg" || format === "jpeg") {
          finalBuffer = await sharp(imageBuffer).jpeg({ quality }).toBuffer();
        } else if (format === "webp") {
          finalBuffer = await sharp(imageBuffer).webp({ quality }).toBuffer();
        } else {
          // PNG (default)
          finalBuffer = imageBuffer;
        }
        
        imageBuffers.push(finalBuffer);
      }
      
      // Cleanup temp file
      await fs.unlink(tempPdfPath).catch(() => {});
      
      return imageBuffers;
      
    } catch (libError) {
      // If @pardnchiu/pdf2image fails, fallback to pdfjs-dist + canvas
      await fs.unlink(tempPdfPath).catch(() => {});
      throw libError;
    }
    
  } catch (error) {
    console.error("Error converting PDF to images:", error);
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to convert PDF to images: ${errorMessage}`);
  }
}

/**
 * Convert PDF page to image using Puppeteer (navigate directly to PDF file)
 */
async function convertPdfPageToImage(
  pdfBuffer: Buffer,
  pageIndex: number,
  format: string,
  quality: number,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  _pageCount: number
): Promise<Buffer> {
  // Try to import Puppeteer - it may not be available in all environments (e.g., Railway worker)
  let puppeteer;
  try {
    // Use dynamic import to avoid build-time errors when Puppeteer is optional
    puppeteer = await import("puppeteer").catch(() => null);
    if (!puppeteer) {
      throw new Error("Puppeteer is not installed. PDF to image conversion requires Puppeteer.");
    }
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error";
    if (errorMessage.includes("Puppeteer")) {
      throw error;
    }
    throw new Error(
      "Puppeteer is not available. PDF to image conversion requires Puppeteer to be installed. " +
      "Please install it: npm install puppeteer"
    );
  }
  const tempPdfPath = path.join(TEMP_DIR, `temp_${uuidv4()}.pdf`);
  
  await fs.writeFile(tempPdfPath, pdfBuffer);
  
  let browser;
  try {
    // Launch Puppeteer browser with additional args for PDF rendering
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--disable-web-security', // Allow file:// URLs
        '--allow-file-access-from-files', // Allow file:// URLs
        '--disable-features=IsolateOrigins,site-per-process', // Help with PDF rendering
      ],
    });
    
    const page = await browser.newPage();
    
    // Set viewport for high quality
    await page.setViewport({
      width: 2480, // A4 width at 300 DPI
      height: 3508, // A4 height at 300 DPI
      deviceScaleFactor: 2, // 2x scale = 600 DPI (high quality)
    });
    
    // Normalize path for file:// URL (Windows needs forward slashes)
    const normalizedPath = tempPdfPath.replace(/\\/g, '/');
    const fileUrl = `file:///${normalizedPath}#page=${pageIndex + 1}`;
    
    // Method 1: Try navigating directly to PDF file
    let navigationSuccess = false;
    try {
      await page.goto(fileUrl, {
        waitUntil: 'load', // Changed from 'networkidle0' to 'load' for better compatibility
        timeout: 90000, // Increased timeout
      });
      // Wait a bit for PDF to fully render
      await new Promise(resolve => setTimeout(resolve, 2000));
      navigationSuccess = true;
    } catch (gotoError) {
      console.warn(`Direct PDF navigation failed, trying iframe approach:`, gotoError);
    }
    
    // Method 2: If direct navigation fails, use iframe in HTML
    if (!navigationSuccess) {
      try {
        // Create HTML page with iframe to embed PDF
        const htmlContent = `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
                }
                html, body {
                  width: 100%;
                  height: 100%;
                  overflow: hidden;
                  background: white;
                }
                iframe {
                  width: 100%;
                  height: 100%;
                  border: none;
                  display: block;
                }
              </style>
            </head>
            <body>
              <iframe src="${fileUrl}" type="application/pdf" width="100%" height="100%"></iframe>
            </body>
          </html>
        `;
        
        // Navigate to data URL with HTML content
        await page.goto(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`, {
          waitUntil: 'load', // Changed from 'networkidle0' to 'load'
          timeout: 90000, // Increased timeout
        });
        
        // Wait for iframe element to load
        await page.waitForSelector('iframe', { timeout: 30000 });
        
        // Wait for PDF content to render - use polling instead of waitForFunction
        let attempts = 0;
        const maxAttempts = 30; // 30 seconds total
        while (attempts < maxAttempts) {
          const iframe = await page.$('iframe');
          if (iframe) {
            const box = await iframe.boundingBox();
            if (box && box.width > 100 && box.height > 100) {
              break;
            }
          }
          await new Promise(resolve => setTimeout(resolve, 1000));
          attempts++;
        }
        
        // Additional wait for PDF to fully render
        await new Promise(resolve => setTimeout(resolve, 3000));
        navigationSuccess = true;
      } catch (iframeError) {
        console.warn(`Iframe approach failed, trying embed approach:`, iframeError);
      }
    }
    
    // Method 3: If both fail, try using embed tag with base64 data URI (smaller PDFs only)
    if (!navigationSuccess && pdfBuffer.length < 10 * 1024 * 1024) { // Only for PDFs < 10MB
      try {
        const pdfBase64 = pdfBuffer.toString('base64');
        const pdfDataUri = `data:application/pdf;base64,${pdfBase64}#page=${pageIndex + 1}`;
        
        const htmlContent = `
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                * {
                  margin: 0;
                  padding: 0;
                  box-sizing: border-box;
                }
                html, body {
                  width: 100%;
                  height: 100%;
                  overflow: hidden;
                  background: white;
                }
                embed {
                  width: 100%;
                  height: 100%;
                  border: none;
                  display: block;
                }
              </style>
            </head>
            <body>
              <embed src="${pdfDataUri}" type="application/pdf" width="100%" height="100%">
            </body>
          </html>
        `;
        
        await page.goto(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`, {
          waitUntil: 'load', // Changed from 'networkidle0' to 'load'
          timeout: 90000, // Increased timeout
        });
        
        await page.waitForSelector('embed', { timeout: 30000 });
        // Wait for PDF to render
        await new Promise(resolve => setTimeout(resolve, 3000));
        navigationSuccess = true;
      } catch (embedError) {
        console.warn(`Embed approach failed:`, embedError);
        throw new Error(`All PDF rendering methods failed. Last error: ${embedError instanceof Error ? embedError.message : String(embedError)}`);
      }
    } else if (!navigationSuccess) {
      throw new Error(`Failed to navigate to PDF. File may be too large for data URI method.`);
    }
    
    // Additional wait for PDF content to fully render (only if not already waited)
    if (!navigationSuccess || navigationSuccess) {
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    
    // Take screenshot of the PDF page
    const screenshotBuffer = await page.screenshot({
      type: 'png',
      fullPage: true,
    });
    
    await browser.close();
    browser = null;
    
    // Process image with sharp to convert format and apply quality
    const sharp = (await import("sharp")).default;
    let finalBuffer: Buffer;
    
    if (format === "jpg" || format === "jpeg") {
      finalBuffer = await sharp(screenshotBuffer).jpeg({ quality }).toBuffer();
    } else if (format === "webp") {
      finalBuffer = await sharp(screenshotBuffer).webp({ quality }).toBuffer();
    } else {
      // PNG (default)
      finalBuffer = screenshotBuffer as Buffer;
    }
    
    // Cleanup
    await fs.unlink(tempPdfPath).catch(() => {});
    
    return finalBuffer;
    
  } catch (error) {
    console.error(`Error converting PDF page ${pageIndex + 1}:`, error);
    
    // Cleanup browser if still open
    if (browser) {
      try {
        await browser.close();
      } catch {
        // Ignore cleanup errors
      }
    }
    
    // Cleanup temp files
    await fs.unlink(tempPdfPath).catch(() => {});
    
    const errorMessage = error instanceof Error ? error.message : String(error);
    throw new Error(`Failed to render PDF page ${pageIndex + 1} using Puppeteer: ${errorMessage}`);
  }
}

/**
 * Convert PDF pages to images (JPG or PNG)
 */
export async function pdfToImageAction(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  await ensureTempDir();

  try {
    const file = formData.get("files") as File | null;
    let format = (formData.get("format") as string) || "png";
    const quality = parseInt((formData.get("quality") as string) || "90", 10);
    
    // Normalize format
    format = format.toLowerCase();
    if (format === "jpeg") {
      format = "jpg";
    }
    
    if (!file) {
      return { success: false, error: "No file uploaded." };
    }

    if (file.type !== "application/pdf") {
      return { success: false, error: "Please upload a PDF file." };
    }

    // Read PDF file
    const arrayBuffer = await file.arrayBuffer();
    const pdfBuffer = Buffer.from(arrayBuffer);
    
    // Get page count using pdf-lib (more reliable than pdfjs-dist in Next.js)
    const { PDFDocument } = await import("pdf-lib");
    const pdfDoc = await PDFDocument.load(pdfBuffer);
    const pageCount = pdfDoc.getPageCount();
    
    if (pageCount === 0) {
      return { success: false, error: "PDF has no pages." };
    }

    const images: Buffer[] = [];
    
    // Convert each page to image using Puppeteer
    for (let i = 0; i < pageCount; i++) {
      try {
        console.log(`Converting page ${i + 1} of ${pageCount} using Puppeteer...`);
        const imageBuffer = await convertPdfPageToImage(
          pdfBuffer,
          i,
          format,
          quality,
          pageCount
        );
        
        images.push(imageBuffer);
        console.log(`Page ${i + 1} converted successfully, size: ${imageBuffer.length} bytes`);
      } catch (pageError) {
        console.error(`Failed to convert page ${i + 1}:`, pageError);
        throw pageError; // Re-throw to stop processing
      }
    }

    // If single page, return image directly
    if (images.length === 1) {
      const base64 = images[0].toString("base64");
      let mimeType = "image/png";
      if (format === "jpg" || format === "jpeg") {
        mimeType = "image/jpeg";
      } else if (format === "webp") {
        mimeType = "image/webp";
      }
      const dataUri = `data:${mimeType};base64,${base64}`;
      
      const fileName = file.name.replace(/\.pdf$/i, `.${format}`);
      return {
        success: true,
        downloadUrl: dataUri,
        fileName,
        newFileName: fileName, // For compatibility with tool-layout.tsx
      } as ActionState & { newFileName?: string };
    }

    // Multiple pages: create ZIP file
    const zip = new JSZip();
    
    images.forEach((imageBuffer, index) => {
      const pageNum = String(index + 1).padStart(3, "0");
      zip.file(`page_${pageNum}.${format}`, imageBuffer);
    });
    
    const zipBuffer = await zip.generateAsync({ type: "nodebuffer" });
    const base64 = zipBuffer.toString("base64");
    const dataUri = `data:application/zip;base64,${base64}`;

    const fileName = file.name.replace(/\.pdf$/i, "_images.zip");
    return {
      success: true,
      downloadUrl: dataUri,
      fileName,
      newFileName: fileName, // For compatibility with tool-layout.tsx
    } as ActionState & { newFileName?: string };
  } catch (error) {
    console.error("PDF to Image conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert PDF to images.",
    };
  }
}
