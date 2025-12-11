"use server";

import { ActionState } from "@/types/actions";
import * as XLSX from "xlsx";

/**
 * Merge multiple Excel files into one
 * Supports both database-stored files and direct file uploads
 */
export async function mergeExcelAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    // Try to get files directly from FormData first
    const files = formData.getAll("files") as File[];
    
    if (files.length >= 2 && files[0] instanceof File) {
      // Direct file upload mode
      return await mergeExcelFromFiles(files);
    }

    // Fallback to database mode if available
    const fileIds = formData.getAll("file_ids") as string[];
    if (fileIds.length >= 2) {
      return await mergeExcelFromDatabase(fileIds);
    }

    return {
      success: false,
      error: "Please upload at least 2 Excel files to merge",
    };
  } catch (error) {
    console.error("Merge Excel error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to merge Excel files",
    };
  }
}

/**
 * Merge Excel files from direct file uploads
 */
async function mergeExcelFromFiles(files: File[]): Promise<ActionState> {
  const mergedWorkbook = XLSX.utils.book_new();

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const buffer = Buffer.from(await file.arrayBuffer());
    const workbook = XLSX.read(buffer, { type: "buffer" });

    // Copy all sheets from each file with prefix
    workbook.SheetNames.forEach((sheetName) => {
      const sheet = workbook.Sheets[sheetName];
      const fileName = file.name.replace(/\.(xlsx?|xls)$/i, "");
      const newSheetName = `${fileName}_${sheetName}`;
      // Truncate sheet name if too long (Excel limit is 31 chars)
      const truncatedName = newSheetName.substring(0, 31);
      XLSX.utils.book_append_sheet(mergedWorkbook, sheet, truncatedName);
    });
  }

  // Write to buffer
  const outputBuffer = XLSX.write(mergedWorkbook, {
    type: "buffer",
    bookType: "xlsx",
  });

  // Create data URI for download
  const base64 = outputBuffer.toString("base64");
  const dataUri = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;

  return {
    success: true,
    downloadUrl: dataUri,
    fileName: `merged_${Date.now()}.xlsx`,
    message: `Successfully merged ${files.length} Excel files`,
  };
}

/**
 * Merge Excel files from database (for future use with S3 storage)
 */
async function mergeExcelFromDatabase(fileIds: string[]): Promise<ActionState> {
  try {
    const { getFileFromStorage } = await import("@/lib/storage");
    const { prisma } = await import("@/lib/prisma");

    const mergedWorkbook = XLSX.utils.book_new();

    for (let i = 0; i < fileIds.length; i++) {
      const fileId = fileIds[i];
      const fileRecord = await prisma.file.findUnique({ where: { id: fileId } });
      
      if (!fileRecord?.uploadKey) {
        return {
          success: false,
          error: `File ${i + 1} not found in database`,
        };
      }

      const buffer = await getFileFromStorage(fileRecord.uploadKey, 50 * 1024 * 1024);
      const workbook = XLSX.read(buffer, { type: "buffer" });

      workbook.SheetNames.forEach((sheetName) => {
        const sheet = workbook.Sheets[sheetName];
        const newSheetName = `File${i + 1}_${sheetName}`;
        const truncatedName = newSheetName.substring(0, 31);
        XLSX.utils.book_append_sheet(mergedWorkbook, sheet, truncatedName);
      });
    }

    const outputBuffer = XLSX.write(mergedWorkbook, {
      type: "buffer",
      bookType: "xlsx",
    });

    const base64 = outputBuffer.toString("base64");
    const dataUri = `data:application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: `merged_${Date.now()}.xlsx`,
      message: `Successfully merged ${fileIds.length} Excel files`,
    };
  } catch (error) {
    return {
      success: false,
      error: "Database merge failed. Use direct file upload instead.",
    };
  }
}
