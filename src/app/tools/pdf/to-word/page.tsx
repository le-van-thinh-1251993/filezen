"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";
// import { FileDown } from "lucide-react";

export default function PdfToWordPage() {
  const { t } = useLanguage();
  return (
    <ToolLayout
      title={t['tools.pdf.toWord.title'] || 'PDF to Word'}
      description={t['tools.pdf.toWord.description'] || 'Convert PDF files to editable Word documents (.docx). Extract text content from your PDFs.'}
      detailedDescription={t['tools.pdf.toWord.detailedDescription'] || ''}
      accept={{
        "application/pdf": [".pdf"],
      }}
      actionEndpoint="/api/pdf/to-word"
      multiple={false}
      submitButtonText={t['tools.pdf.toWord.submit'] || 'Convert to Word'}
    />
  );
}
