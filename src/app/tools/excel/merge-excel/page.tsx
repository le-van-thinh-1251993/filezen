"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";

export default function MergeExcelPage() {
  const { t } = useLanguage();
  return (
    <ToolLayout
      title={t['tools.excel.merge.title'] || 'Merge Excel Files'}
      description={t['tools.excel.merge.description'] || 'Combine multiple Excel files into one workbook. All sheets from each file will be combined with prefixes.'}
      detailedDescription={t['tools.excel.merge.detailedDescription'] || ''}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"],
      }}
      multiple={true}
      actionEndpoint="/api/tools/excel/merge-excel"
      submitButtonText={t['tools.excel.merge.submit'] || 'Merge Excel Files'}
    />
  );
}
