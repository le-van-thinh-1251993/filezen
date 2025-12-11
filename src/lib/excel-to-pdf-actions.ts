"use server";

import { ActionState } from "@/types/actions";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import * as XLSX from "xlsx";

/**
 * Convert Excel to PDF
 * Extracts data from first sheet and creates a simple table in PDF
 */
export async function excelToPdfAction(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  try {
    const file = formData.get("files") as File | null;
    
    if (!file) {
      return { success: false, error: "No file uploaded." };
    }

    const validTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv"
    ];
    
    if (!validTypes.includes(file.type)) {
      return { success: false, error: "Please upload an Excel file (.xlsx, .xls) or CSV." };
    }

    // Read Excel file
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "buffer" });
    
    // Get first sheet
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    
    // Convert to array of arrays
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
    
    if (!data || data.length === 0) {
      return { success: false, error: "No data found in Excel file." };
    }

    // Create PDF
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    const fontSize = 10;
    const lineHeight = fontSize * 1.5;
    const margin = 40;
    const pageWidth = 842; // A4 landscape
    const pageHeight = 595;
    const maxWidth = pageWidth - (margin * 2);

    let page = pdfDoc.addPage([pageWidth, pageHeight]);
    let yPosition = pageHeight - margin;

    // Helper function to sanitize text for WinAnsi encoding
    const sanitizeText = (str: any): string => {
      if (str === null || str === undefined) return "";
      const text = String(str);
      return text
        .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a')
        .replace(/[ÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴ]/g, 'A')
        .replace(/[èéẹẻẽêềếệểễ]/g, 'e')
        .replace(/[ÈÉẸẺẼÊỀẾỆỂỄ]/g, 'E')
        .replace(/[ìíịỉĩ]/g, 'i')
        .replace(/[ÌÍỊỈĨ]/g, 'I')
        .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o')
        .replace(/[ÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠ]/g, 'O')
        .replace(/[ùúụủũưừứựửữ]/g, 'u')
        .replace(/[ÙÚỤỦŨƯỪỨỰỬỮ]/g, 'U')
        .replace(/[ỳýỵỷỹ]/g, 'y')
        .replace(/[ỲÝỴỶỸ]/g, 'Y')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .replace(/[^\x00-\x7F]/g, '');
    };

    // Draw title
    const title = `Sheet: ${firstSheetName}`;
    page.drawText(sanitizeText(title), {
      x: margin,
      y: yPosition,
      size: 14,
      font: boldFont,
      color: rgb(0, 0, 0),
    });
    yPosition -= lineHeight * 2;

    // Calculate column widths (simple equal distribution)
    const maxColumns = Math.max(...data.map(row => row.length));
    const columnWidth = Math.min(maxWidth / maxColumns, 150);

    // Limit rows to prevent huge PDFs (max 500 rows)
    const maxRows = Math.min(data.length, 500);
    let rowsProcessed = 0;
    
    // Draw data rows
    for (let i = 0; i < maxRows; i++) {
      const row = data[i];
      
      // Check if need new page
      if (yPosition < margin + lineHeight) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        yPosition = pageHeight - margin;
      }

      // Draw row
      let xPosition = margin;
      const isHeader = i === 0;
      
      for (let j = 0; j < row.length; j++) {
        const cellValue = sanitizeText(row[j]);
        // Adjust truncate length based on column width
        const maxChars = Math.floor(columnWidth / 6); // ~6 pixels per char
        const truncated = cellValue.length > maxChars ? cellValue.substring(0, maxChars - 3) + "..." : cellValue;
        
        page.drawText(truncated, {
          x: xPosition,
          y: yPosition,
          size: fontSize,
          font: isHeader ? boldFont : font,
          color: rgb(0, 0, 0),
        });
        
        xPosition += columnWidth;
        
        // Break if too many columns
        if (xPosition > pageWidth - margin) break;
      }
      
      yPosition -= lineHeight;
      rowsProcessed++;
    }
    
    // Add note if truncated
    if (data.length > maxRows) {
      yPosition -= lineHeight;
      if (yPosition < margin) {
        page = pdfDoc.addPage([pageWidth, pageHeight]);
        yPosition = pageHeight - margin;
      }
      page.drawText(`... (Showing ${maxRows} of ${data.length} rows. Export truncated to prevent large PDF)`, {
        x: margin,
        y: yPosition,
        size: 8,
        font: font,
        color: rgb(0.7, 0, 0),
      });
    }

    // Add footer
    const totalPages = pdfDoc.getPageCount();
    for (let i = 0; i < totalPages; i++) {
      const page = pdfDoc.getPages()[i];
      page.drawText(`Page ${i + 1} of ${totalPages}`, {
        x: pageWidth - margin - 60,
        y: 20,
        size: 8,
        font: font,
        color: rgb(0.5, 0.5, 0.5),
      });
    }

    // Save PDF
    const pdfBytes = await pdfDoc.save();
    const base64 = Buffer.from(pdfBytes).toString("base64");
    const dataUri = `data:application/pdf;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: file.name.replace(/\.(xlsx?|xls|csv)$/i, ".pdf"),
    };
  } catch (error) {
    console.error("Excel to PDF conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert Excel to PDF.",
    };
  }
}
