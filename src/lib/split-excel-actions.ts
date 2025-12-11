"use server";

import { ActionState } from "@/types/actions";
import * as XLSX from "xlsx";

/**
 * Split Excel file into multiple files by sheet or by rows
 */
export async function splitExcelAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    const file = formData.get("files") as File | null;
    const splitMode = formData.get("splitMode") as string || "bySheet"; // bySheet | byRows
    const rowsPerFile = parseInt(formData.get("rowsPerFile") as string || "100");

    if (!file) {
      return {
        success: false,
        error: "Please upload an Excel file",
      };
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });

    if (splitMode === "bySheet") {
      // Split by sheet - create one file per sheet
      const files: { name: string; data: string }[] = [];

      for (const sheetName of workbook.SheetNames) {
        const newWorkbook = XLSX.utils.book_new();
        const sheet = workbook.Sheets[sheetName];
        XLSX.utils.book_append_sheet(newWorkbook, sheet, sheetName);

        const outputBuffer = XLSX.write(newWorkbook, {
          type: "buffer",
          bookType: "xlsx",
        });

        const base64 = outputBuffer.toString("base64");
        const dataUri = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;

        files.push({
          name: `${sheetName}.xlsx`,
          data: dataUri,
        });
      }

      // For multiple files, we'll return a JSON with file list
      // The frontend will need to handle multiple downloads
      return {
        success: true,
        files: files,
        message: `Split into ${files.length} files (one per sheet)`,
      };
    } else if (splitMode === "byRows") {
      // Split by rows - take first sheet and split into chunks
      const firstSheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[firstSheetName];
      const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

      if (data.length === 0) {
        return {
          success: false,
          error: "No data found in the Excel file",
        };
      }

      const header = data[0];
      const rows = data.slice(1);
      const files: { name: string; data: string }[] = [];

      // Split rows into chunks
      for (let i = 0; i < rows.length; i += rowsPerFile) {
        const chunk = rows.slice(i, i + rowsPerFile);
        const newData = [header, ...chunk];

        const newWorkbook = XLSX.utils.book_new();
        const newSheet = XLSX.utils.aoa_to_sheet(newData);
        XLSX.utils.book_append_sheet(newWorkbook, newSheet, "Sheet1");

        const outputBuffer = XLSX.write(newWorkbook, {
          type: "buffer",
          bookType: "xlsx",
        });

        const base64 = outputBuffer.toString("base64");
        const dataUri = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;

        const fileNumber = Math.floor(i / rowsPerFile) + 1;
        files.push({
          name: `split_${fileNumber}.xlsx`,
          data: dataUri,
        });
      }

      return {
        success: true,
        files: files,
        message: `Split into ${files.length} files (${rowsPerFile} rows per file)`,
      };
    } else {
      return {
        success: false,
        error: "Invalid split mode. Use 'bySheet' or 'byRows'",
      };
    }
  } catch (error) {
    console.error("Split Excel error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to split Excel file",
    };
  }
}
