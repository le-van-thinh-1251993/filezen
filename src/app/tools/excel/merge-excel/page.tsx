"use client";

import { ToolLayout } from "@/components/tool-layout";

export default function MergeExcelPage() {
  return (
    <ToolLayout
      title="Merge Excel Files"
      description="Combine multiple Excel files into one workbook. All sheets from each file will be combined with prefixes."
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"],
      }}
      multiple={true}
      actionEndpoint="/api/tools/excel/merge-excel"
      submitButtonText="Merge Excel Files"
    />
  );
}
