"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ExcelToJsonPage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">{t['tools.excel.toJson.title'] || 'Excel to JSON'}</h1>

        <ToolLayout
          title=""
          description=""
          detailedDescription={t['tools.excel.toJson.detailedDescription'] || ''}
          accept={{
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
            "application/vnd.ms-excel": [".xls"],
            "text/csv": [".csv"],
          }}
          actionEndpoint="/api/excel/to-json"
          multiple={false}
          submitButtonText={t['tools.excel.toJson.submit'] || 'Convert to JSON'}
        />
      </div>
    </div>
  );
}
