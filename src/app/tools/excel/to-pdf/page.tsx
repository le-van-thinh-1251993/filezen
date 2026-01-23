"use client";

import { useRef, useEffect } from "react";
import { FileType } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ExcelToPDFPage() {
  const { t } = useLanguage();
  const processorRef = useRef<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/excel').then(({ ExcelToPDFProcessor }) => {
      processorRef.current = new ExcelToPDFProcessor();
    });
  }, []);

  if (!processorRef.current) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.excel.toPdf.title'] || 'Excel to PDF'}
      description={t['tools.excel.toPdf.description'] || 'Convert Excel spreadsheets to professional PDF documents.'}
      processor={processorRef.current}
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
