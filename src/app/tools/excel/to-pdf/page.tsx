"use client";

import { ToolLayout } from "@/components/tool-layout";

export default function ExcelToPdfPage() {
  return (
    <ToolLayout
      title="Excel to PDF"
      description="Convert Excel spreadsheets (.xlsx, .xls, .csv) to PDF format. First sheet will be converted to a table."
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"],
        "text/csv": [".csv"],
      }}
      actionEndpoint="/api/excel/to-pdf"
      multiple={false}
      submitButtonText="Convert to PDF"
    />
  );
}
