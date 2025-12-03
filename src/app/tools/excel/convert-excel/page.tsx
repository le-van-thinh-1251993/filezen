"use client";

import { convertExcelToCsv } from "@/lib/actions"; // Import từ actions gốc
import { ToolLayout } from "@/components/tool-layout";
import { FileSpreadsheet } from "lucide-react";

export default function ConvertExcelPage() {
  return (
    <ToolLayout
      title="Convert Excel to CSV"
      description="Convert your spreadsheet (.xlsx, .xls) files to CSV format instantly."
      action={convertExcelToCsv}
      accept={{ 
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={false}
      submitButtonText="Convert to CSV"
      submitButtonIcon={FileSpreadsheet}
    />
  );
}