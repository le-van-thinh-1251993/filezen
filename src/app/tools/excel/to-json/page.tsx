"use client";

import { useState, useEffect } from "react";
import { Copy } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ExcelToJSONPage() {
  const { t } = useLanguage();
  const [processor, setProcessor] = useState<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/excel').then(({ ExcelToJSONProcessor }) => {
      setProcessor(new ExcelToJSONProcessor());
    });
  }, []);

  if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.excel.toJson.title'] || 'Excel to JSON'}
      description={t['tools.excel.toJson.description'] || 'Convert Excel spreadsheets to JSON format.'}
      processor={processor}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={false}
      submitButtonText={t['tools.excel.toJson.submit'] || 'Convert to JSON'}
      submitButtonIcon={Copy}
      downloadFilename="converted"
    />
  );
}
