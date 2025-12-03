"use client";

import { convertFromExcel } from "@/lib/actions/excel-actions";
import { ToolLayout } from "@/components/tool-layout";
import { RotateCw } from "lucide-react";

export default function ConvertExcelPage() {
  return (
    <ToolLayout
      title="Convert from Excel"
      description="Convert Excel files to other formats like CSV."
      action={convertFromExcel}
      accept={{ "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"] }}
      multiple={false}
      submitButtonText="Convert Excel"
      submitButtonIcon={RotateCw}
    >
      {/* Options for conversion can be added here, e.g., a select for output format */}
    </ToolLayout>
  );
}