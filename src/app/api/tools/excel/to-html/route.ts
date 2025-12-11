import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = (formData.get("file") || formData.get("files")) as File | null;
    const includeStyles = formData.get("includeStyles") === "true";
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

    // Validate file type
    const validTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel"
    ];
    
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { success: false, error: "Please upload an Excel file (.xlsx or .xls)" },
        { status: 400 }
      );
    }

    // Read Excel file
    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "array" });
    
    // Get first sheet
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    if (!worksheet) {
      return NextResponse.json(
        { success: false, error: "No worksheet found in Excel file" },
        { status: 400 }
      );
    }

    // Convert to HTML with optional styling
    const htmlContent = XLSX.utils.sheet_to_html(worksheet, { 
      header: includeStyles ? '<style>table { border-collapse: collapse; } td, th { border: 1px solid #ddd; padding: 8px; } th { background-color: #f2f2f2; font-weight: bold; }</style>' : '',
      footer: ''
    });

    // Wrap in complete HTML document
    const fullHtml = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${sheetName}</title>
    ${includeStyles ? '<style>body { font-family: Arial, sans-serif; margin: 20px; } table { border-collapse: collapse; width: 100%; } td, th { border: 1px solid #ddd; padding: 8px; text-align: left; } th { background-color: #4CAF50; color: white; font-weight: bold; } tr:nth-child(even) { background-color: #f2f2f2; }</style>' : ''}
</head>
<body>
    <h1>${sheetName}</h1>
    ${htmlContent}
</body>
</html>`;

    const fileName = file.name.replace(/\.(xlsx?|xls)$/i, ".html");

    // Return HTML as file
    return new NextResponse(fullHtml, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });

  } catch (error) {
    console.error("Excel to HTML conversion error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Conversion failed" },
      { status: 500 }
    );
  }
}
