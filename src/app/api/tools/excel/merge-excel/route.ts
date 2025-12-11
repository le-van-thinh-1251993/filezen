import { NextRequest, NextResponse } from "next/server";
import * as XLSX from "xlsx";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const files = formData.getAll("files") as File[];
    
    if (!files || files.length === 0) {
      return NextResponse.json(
        { success: false, error: "No files uploaded" },
        { status: 400 }
      );
    }

    if (files.length < 2) {
      return NextResponse.json(
        { success: false, error: "Please upload at least 2 Excel files to merge" },
        { status: 400 }
      );
    }

    // Create new workbook for merged result
    const mergedWorkbook = XLSX.utils.book_new();

    // Process each file
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      
      const validTypes = [
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "application/vnd.ms-excel"
      ];
      
      if (!validTypes.includes(file.type)) {
        return NextResponse.json(
          { success: false, error: `File ${file.name} is not a valid Excel file` },
          { status: 400 }
        );
      }

      const arrayBuffer = await file.arrayBuffer();
      const workbook = XLSX.read(arrayBuffer, { type: "array" });

      // Copy all sheets from this workbook
      workbook.SheetNames.forEach((sheetName) => {
        const worksheet = workbook.Sheets[sheetName];
        
        // Generate unique sheet name (prefix with file number if conflicts)
        let finalSheetName = sheetName;
        if (mergedWorkbook.SheetNames.includes(finalSheetName)) {
          finalSheetName = `File${i + 1}_${sheetName}`;
        }
        
        // Ensure uniqueness
        let counter = 1;
        let testName = finalSheetName;
        while (mergedWorkbook.SheetNames.includes(testName)) {
          testName = `${finalSheetName}_${counter}`;
          counter++;
        }
        
        XLSX.utils.book_append_sheet(mergedWorkbook, worksheet, testName);
      });
    }

    if (mergedWorkbook.SheetNames.length === 0) {
      return NextResponse.json(
        { success: false, error: "No sheets found to merge" },
        { status: 400 }
      );
    }

    // Generate merged Excel file
    const mergedBuffer = XLSX.write(mergedWorkbook, { 
      type: "buffer", 
      bookType: "xlsx" 
    });

    const fileName = `merged_${Date.now()}.xlsx`;

    // Return merged Excel as file
    return new NextResponse(mergedBuffer, {
      headers: {
        "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="${fileName}"`,
      },
    });

  } catch (error) {
    console.error("Merge Excel error:", error);
    return NextResponse.json(
      { success: false, error: error instanceof Error ? error.message : "Merge failed" },
      { status: 500 }
    );
  }
}
