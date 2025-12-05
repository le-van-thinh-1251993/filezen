"use client";
import { ToolLayout } from "@/components/tool-layout";
import { FileSpreadsheet } from "lucide-react";
import ExcelPreview from "@/features/excel/components/ExcelPreview";

export default function ConvertExcelPage() {
  return (
    <ToolLayout
      title="Convert Excel to CSV"
      description="Convert your spreadsheet (.xlsx, .xls) files to CSV format instantly."
      actionEndpoint="/api/excel/convert"
      accept={{ 
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={false}
      submitButtonText="Convert to CSV"
      submitButtonIcon={FileSpreadsheet}
    >
      <ExcelPreview fileUrl={undefined} />
    </ToolLayout>
  );
}