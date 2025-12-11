"use server";

import { ActionState } from "@/types/actions";
import * as XLSX from "xlsx";
import { prisma } from "@/lib/prisma";

/**
 * Convert Excel to JSON
 * Reads first sheet and exports as JSON array
 */
export async function excelToJsonAction(
  prevState: any,
  formData: FormData
): Promise<ActionState> {
  try {
    const validTypes = [
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "application/vnd.ms-excel",
      "text/csv",
    ];

    // Prefer presigned upload (file_ids)
    const fileIdsField = formData.get("file_ids") as string | null;
    const fileIds: string[] = fileIdsField ? JSON.parse(fileIdsField) : [];

    let fileBuffer: ArrayBuffer;
    let fileName = "excel.xlsx";
    let mimeType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";

    if (fileIds.length > 0) {
      const { getFileFromStorage } = await import("@/lib/storage");
      const fileRecord = await prisma.file.findUnique({ where: { id: fileIds[0] } });
      if (!fileRecord?.uploadKey) {
        return { success: false, error: "The specified key does not exist." };
      }
      const buffer = await getFileFromStorage(fileRecord.uploadKey, 50 * 1024 * 1024);
      const uint8 = new Uint8Array(buffer);
      fileBuffer = uint8.buffer;
      const providedName = formData.get("file_name_0") as string | null;
      fileName = providedName || fileName;
      mimeType = providedName?.toLowerCase().endsWith(".csv") ? "text/csv" : (fileRecord.mimeType || mimeType);
    } else {
      // Fallback to direct file upload
      const file = (formData.get("file") || formData.get("files")) as File | null;
      if (!file) {
        return { success: false, error: "No file uploaded." };
      }
      if (!validTypes.includes(file.type)) {
        return {
          success: false,
          error: "Please upload an Excel file (.xlsx, .xls) or CSV.",
        };
      }
      fileName = file.name;
      mimeType = file.type;
      fileBuffer = await file.arrayBuffer();
    }

    const workbook = XLSX.read(fileBuffer, { type: "buffer" });
    const firstSheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[firstSheetName];
    const jsonData = XLSX.utils.sheet_to_json(worksheet);

    if (!jsonData || jsonData.length === 0) {
      return { success: false, error: "No data found in Excel file." };
    }

    const jsonString = JSON.stringify(jsonData, null, 2);
    const base64 = Buffer.from(jsonString, "utf-8").toString("base64");
    const dataUri = `data:application/json;base64,${base64}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: fileName.replace(/\.(xlsx?|xls|csv)$/i, ".json"),
    };
  } catch (error) {
    console.error("Excel to JSON conversion error:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : "Failed to convert Excel to JSON.",
    };
  }
}
