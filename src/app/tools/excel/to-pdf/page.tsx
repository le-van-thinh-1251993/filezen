"use client";

import { useState, useEffect } from "react";
import { FileType } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ExcelToPDFPage() {
  const { t } = useLanguage();
  const [processor, setProcessor] = useState<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/excel').then(({ ExcelToPDFProcessor }) => {
      setProcessor(new ExcelToPDFProcessor());
    });
  }, []);

  if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.excel.toPdf.title'] || 'Excel to PDF'}
      description={t['tools.excel.toPdf.description'] || 'Convert Excel spreadsheets to professional PDF documents.'}
      processor={processor}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={false}
      submitButtonText={t['tools.excel.toPdf.submit'] || 'Convert to PDF'}
      submitButtonIcon={FileType}
      downloadFilename="converted-spreadsheet"
      processOptions={{ orientation: 'portrait', pageSize: 'a4' }}
    />
  );
}
