"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ExcelToPdfPage() {
  const { t } = useLanguage();
  return (
    <ToolLayout
      title={t['tools.excel.toPdf.title'] || 'Excel to PDF'}
      description={t['tools.excel.toPdf.description'] || 'Convert Excel spreadsheets (.xlsx, .xls, .csv) to PDF format. First sheet will be converted to a table.'}
      detailedDescription={t['tools.excel.toPdf.detailedDescription'] || ''}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"],
        "text/csv": [".csv"],
      }}
      actionEndpoint="/api/excel/to-pdf"
      multiple={false}
      submitButtonText={t['tools.excel.toPdf.submit'] || 'Convert to PDF'}
    />
  );
}
