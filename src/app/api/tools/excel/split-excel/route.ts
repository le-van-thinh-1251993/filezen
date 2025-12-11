import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";
import JSZip from "jszip";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = (formData.get("file") || formData.get("files")) as File | null;
    const mode = formData.get("mode") as string || "bySheet";
    const rowsPerFile = parseInt(formData.get("rowsPerFile") as string) || 1000;
    
    if (!file) {
      return NextResponse.json(
        { success: false, error: "No file uploaded" },
        { status: 400 }
      );
    }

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

    const arrayBuffer = await file.arrayBuffer();
    const workbook = XLSX.read(arrayBuffer, { type: "array" });

    if (workbook.SheetNames.length === 0) {
      return NextResponse.json(
        { success: false, error: "No sheets found in Excel file" },
        { status: 400 }
      );
    }

    const zip = new JSZip();
    const baseName = file.name.replace(/\.(xlsx?|xls)$/i, "");

    if (mode === "bySheet") {
      // Split by sheet - each sheet becomes a separate file
      workbook.SheetNames.forEach((sheetName) => {
        const newWorkbook = XLSX.utils.book_new();
        const worksheet = workbook.Sheets[sheetName];
        XLSX.utils.book_append_sheet(newWorkbook, worksheet, sheetName);
        
        const buffer = XLSX.write(newWorkbook, { type: "buffer", bookType: "xlsx" });
        const fileName = `${baseName}_${sheetName.replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`;
        zip.file(fileName, buffer);
      });

    } else if (mode === "byRows") {
      // Split by rows - divide each sheet into chunks
      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 }) as any[][];
        
        if (jsonData.length === 0) return;

        // Get headers (first row)
        const headers = jsonData[0];
        const dataRows = jsonData.slice(1);

        if (dataRows.length === 0) {
          // Only headers, create single file
          const newWorkbook = XLSX.utils.book_new();
          const newWorksheet = XLSX.utils.aoa_to_sheet([headers]);
          XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, sheetName);
          
          const buffer = XLSX.write(newWorkbook, { type: "buffer", bookType: "xlsx" });
          const fileName = `${baseName}_${sheetName}_part1.xlsx`;
          zip.file(fileName, buffer);
          return;
        }

        // Split data into chunks
        const chunks = Math.ceil(dataRows.length / rowsPerFile);
        
        for (let i = 0; i < chunks; i++) {
          const start = i * rowsPerFile;
          const end = Math.min(start + rowsPerFile, dataRows.length);
          const chunkData = [headers, ...dataRows.slice(start, end)];
          
          const newWorkbook = XLSX.utils.book_new();
          const newWorksheet = XLSX.utils.aoa_to_sheet(chunkData);
          XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, sheetName);
          
          const buffer = XLSX.write(newWorkbook, { type: "buffer", bookType: "xlsx" });
          const fileName = `${baseName}_${sheetName}_part${i + 1}.xlsx`;
          zip.file(fileName, buffer);
        }
      });

    } else {
      return NextResponse.json(
        { success: false, error: "Invalid mode. Use 'bySheet' or 'byRows'" },
        { status: 400 }
      );
    }

    // Generate ZIP file
    const zipBuffer = await zip.generateAsync({ type: "uint8array" });
    const zipFileName = `${baseName}_split.zip`;

    // Return ZIP file - convert Uint8Array to Buffer
    return new NextResponse(Buffer.from(zipBuffer), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${zipFileName}"`,
      },
    });

  } catch (error) {
    console.error("Split Excel error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Split failed" },
      { status: 500 }
    );
  }
}
