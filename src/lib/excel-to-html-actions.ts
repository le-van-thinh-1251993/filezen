"use server";

import { ActionState } from "@/types/actions";
import * as XLSX from "xlsx";

/**
 * Convert Excel to HTML table
 */
export async function excelToHtmlAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    const file = formData.get("files") as File | null;
    const includeStyles = formData.get("includeStyles") === "true";
    const sheetIndex = parseInt(formData.get("sheetIndex") as string || "0");

    if (!file) {
      return {
        success: false,
        error: "Please upload an Excel file",
      };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });

    // Get the specified sheet or first sheet
    const sheetName = workbook.SheetNames[sheetIndex] || workbook.SheetNames[0];
    if (!sheetName) {
      return {
        success: false,
        error: "No sheets found in Excel file",
      };
    }

    const worksheet = workbook.Sheets[sheetName];

    // Convert to HTML
    const html = XLSX.utils.sheet_to_html(worksheet, { 
      header: "",
      footer: "",
    });

    // Add styling if requested
    let styledHtml = html;
    if (includeStyles) {
      styledHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${sheetName} - Excel to HTML</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      margin: 20px;
      background-color: #f5f5f5;
    }
    .container {
      max-width: 100%;
      overflow-x: auto;
      background: white;
      padding: 20px;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin: 0;
    }
    table td, table th {
      border: 1px solid #ddd;
      padding: 8px;
      text-align: left;
    }
    table th {
      background-color: #4CAF50;
      color: white;
      font-weight: bold;
    }
    table tr:nth-child(even) {
      background-color: #f9f9f9;
    }
    table tr:hover {
      background-color: #f5f5f5;
    }
    h1 {
      color: #333;
      margin-top: 0;
    }
  </style>
</head>
<body>
  <div class="container">
    <h1>${sheetName}</h1>
    ${html}
  </div>
</body>
</html>`;
    }

    // Create data URI for download
    const base64 = Buffer.from(styledHtml).toString("base64");
    const dataUri = `data:text/html;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: `${file.name.replace(/\.(xlsx?|xls)$/i, "")}_${sheetName}.html`,
      result: styledHtml, // Also return HTML for preview
    };
  } catch (error) {
    console.error("Excel to HTML conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert Excel to HTML",
    };
  }
}
