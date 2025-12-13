"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";

export default function CsvToJsonPage() {
  const { t } = useLanguage();
  return (
    <div className="container mx-auto py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">{t['tools.text.csvToJson.title'] || 'CSV to JSON Converter'}</h1>

        <ToolLayout
          title=""
          description=""
          detailedDescription={t['tools.text.csvToJson.detailedDescription'] || ''}
          accept={{ "text/csv": [".csv"] }}
          actionEndpoint="/api/text/csv-to-json"
          submitButtonText={t['tools.text.csvToJson.submit'] || 'Convert to JSON'}
        />
      </div>
    </div>
  );
}
