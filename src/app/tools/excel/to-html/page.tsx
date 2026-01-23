"use client";

import { useState, useEffect } from "react";
import { Copy } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ExcelToHTMLPage() {
  const { t } = useLanguage();
  const [processor, setProcessor] = useState<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/excel').then(({ ExcelToHTMLProcessor }) => {
      setProcessor(new ExcelToHTMLProcessor());
    });
  }, []);

  if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.excel.toHtml.title'] || 'Excel to HTML'}
      description={t['tools.excel.toHtml.description'] || 'Convert Excel spreadsheets to HTML table.'}
      processor={processor}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={false}
      submitButtonText={t['tools.excel.toHtml.submit'] || 'Convert to HTML'}
      submitButtonIcon={Copy}
      downloadFilename="table"
    />
  );
}
