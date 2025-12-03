"use server";

import { ToolActionResponse } from "../types";
import { z } from "zod";
import { zodfd } from "zod-form-data";

const schema = zodfd.formData({
  files: zodfd.file(),
  // Bạn có thể thêm các trường khác ở đây, ví dụ: format: z.enum(["csv", "json"])
});

export async function convertFromExcel(formData: FormData): Promise<ToolActionResponse> {
  try {
    const { files: file } = schema.parse(formData);
    console.log("Processing Excel file:", file.name);
    // TODO: Implement actual XLSX to CSV/etc. conversion logic here
    return { success: true, message: `Successfully processed ${file.name}. Download is not yet available.` };
  } catch (error) {
    return { success: false, message: "An error occurred during Excel file processing." };
  }
}