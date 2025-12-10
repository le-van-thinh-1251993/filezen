"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { FileText } from "lucide-react";
import WordPreview from "@/features/word/components/WordPreview"; 

export default function WordToTextPage() {
  const [extractedText, setExtractedText] = useState<string | undefined>(undefined);

  const handleSuccess = (result: any) => {
    if (result.text) {
      setExtractedText(result.text);
    }
  };

  return (
    <ToolLayout
      title="Document to Text"
      description="Extract text content from Word (.docx), PDF, Excel (.xlsx, .xls), and Text (.txt) files."
      actionEndpoint="/api/word/convert"
      accept={{
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
        "application/pdf": [".pdf"],
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"],
        "text/plain": [".txt"]
      }}
      multiple={false}
      submitButtonText="Extract Text"
      submitButtonIcon={FileText}
      onSuccess={handleSuccess}
    >
      <WordPreview text={extractedText} />
    </ToolLayout>
  );
}
