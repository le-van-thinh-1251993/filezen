"use client";

import { ToolLayout } from "@/components/tool-layout";

export default function ExcelToJsonPage() {
  return (
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">Excel to JSON</h1>
        <p className="text-muted-foreground mb-6">
          Convert Excel spreadsheets to JSON array format
        </p>

        <ToolLayout
          title="Upload Excel File"
          description="Select an Excel file (.xlsx, .xls, .csv) to convert to JSON"
          accept={{
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
            "application/vnd.ms-excel": [".xls"],
            "text/csv": [".csv"],
          }}
          actionEndpoint="/api/excel/to-json"
          multiple={false}
          submitButtonText="Convert to JSON"
        />
      </div>
    </div>
  );
}
