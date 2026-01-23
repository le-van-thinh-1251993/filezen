"use client";

import { useState, useEffect } from "react";
import { Copy } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ExcelToCSVPage() {
  const { t } = useLanguage();
  const [processor, setProcessor] = useState<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/excel').then(({ ExcelToCSVProcessor }) => {
      setProcessor(new ExcelToCSVProcessor());
    });
  }, []);

  if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.excel.csv.title'] || 'Excel to CSV'}
      description={t['tools.excel.csv.description'] || 'Convert Excel spreadsheets to CSV format.'}
      processor={processor}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={false}
      submitButtonText={t['tools.excel.csv.submit'] || 'Convert to CSV'}
      submitButtonIcon={Copy}
      downloadFilename="converted"
    />
  );
}