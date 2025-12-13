"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { FileText } from "lucide-react";
import WordPreview from "@/features/word/components/WordPreview";
import { useLanguage } from "@/components/language-context"; 

export default function WordToTextPage() {
  const { t } = useLanguage();
  const [extractedText, setExtractedText] = useState<string | undefined>(undefined);

  const handleSuccess = (result: any) => {
    if (result.text) {
      setExtractedText(result.text);
    }
  };

  return (
    <ToolLayout
      title={t['tools.word.extract.title'] || 'Document to Text'}
      description={t['tools.word.extract.description'] || 'Extract text content from Word (.docx), PDF, Excel (.xlsx, .xls), and Text (.txt) files.'}
      detailedDescription={t['tools.word.extract.detailedDescription'] || ''}
      actionEndpoint="/api/word/convert"
      accept={{
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
        "application/pdf": [".pdf"],
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"],
        "text/plain": [".txt"]
      }}
      multiple={false}
      submitButtonText={t['tools.word.convert.submit'] || 'Extract Text'}
      submitButtonIcon={FileText}
      onSuccess={handleSuccess}
    >
      <WordPreview text={extractedText} />
    </ToolLayout>
  );
}
