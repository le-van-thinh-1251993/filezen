"use server";

import { ActionState } from "@/types/actions";
import { prisma } from "@/lib/prisma";

function parseCSV(csv: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    const nextChar = csv[i + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        // Escaped quote
        currentField += '"';
        i++; // Skip next quote
      } else {
        // Toggle quote state
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      // End of field
      currentRow.push(currentField.trim());
      currentField = "";
    } else if ((char === "\n" || char === "\r") && !inQuotes) {
      // End of row
      if (char === "\r" && nextChar === "\n") {
        i++; // Skip \n in \r\n
      }
      if (currentField || currentRow.length > 0) {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = "";
      }
    } else {
      currentField += char;
    }
  }

  // Push last field and row
  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows;
}

export async function csvToJsonAction(
  _prevState: ActionState | null,
  formData: FormData
): Promise<ActionState> {
  try {
    // Read file_ids when presigned uploads are used
    const fileIdsField = formData.get("file_ids") as string | null;
    const fileIds: string[] = fileIdsField ? JSON.parse(fileIdsField) : [];

    let csvText = "";
    let fileName = formData.get("file_name_0") as string | null;

    if (fileIds.length > 0) {
      if (!fileName || !fileName.toLowerCase().endsWith(".csv")) {
        return {
          success: false,
          error: "Please upload a valid CSV file",
        };
      }
      const { getFileFromStorage } = await import("@/lib/storage");
      const fileRecord = await prisma.file.findUnique({ where: { id: fileIds[0] } });
      if (!fileRecord?.uploadKey) {
        return { success: false, error: "The specified key does not exist." };
      }
      const buffer = await getFileFromStorage(fileRecord.uploadKey, 10 * 1024 * 1024); // 10MB max
      csvText = buffer.toString("utf-8");
    } else {
      // Fallback to direct file upload (non-presigned)
      const file = (formData.get("file") || formData.get("files")) as File | null;
      if (!file) {
        return {
          success: false,
          error: "Please upload a CSV file",
        };
      }
      if (!file.name.toLowerCase().endsWith(".csv")) {
        return {
          success: false,
          error: "Please upload a valid CSV file",
        };
      }
      fileName = file.name;
      csvText = await file.text();
    }
    const rows = parseCSV(csvText);

    if (rows.length === 0) {
      return {
        success: false,
        error: "CSV file is empty",
      };
    }

    // First row is headers
    const headers = rows[0];
    const dataRows = rows.slice(1);

    // Convert to JSON array of objects
    const jsonData = dataRows.map((row) => {
      const obj: Record<string, string> = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] || "";
      });
      return obj;
    });

    const jsonString = JSON.stringify(jsonData, null, 2);

    // Create data URI for download
    const base64Json = Buffer.from(jsonString).toString("base64");
    const dataUri = `data:application/json;base64,${base64Json}`;

    return {
      success: true,
      downloadUrl: dataUri,
      fileName: (fileName || "output.csv").replace(".csv", ".json"),
    };
  } catch (error) {
    console.error("CSV to JSON conversion error:", error);
    return {
      success: false,
      error: "Failed to convert CSV to JSON",
    };
  }
}
