"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { FileText } from "lucide-react";
import DuplicatePreview from "@/features/word/components/DuplicatePreview";

interface DuplicateInfo {
  text: string;
  lines: number[];
  count: number;
}

export default function TextDuplicatePage() {
  const [duplicates, setDuplicates] = useState<DuplicateInfo[] | undefined>(undefined);

  const handleSuccess = (result: any) => {
    console.log("Duplicate result:", result);
    if (result.duplicates) {
      setDuplicates(result.duplicates);
    } else {
      setDuplicates([]);
    }
  };

  return (
    <ToolLayout
      title="Text Duplicate Finder"
      description="Find duplicate text lines in documents (.txt, .docx, .xlsx, .pdf)."
      actionEndpoint="/api/word/duplicates"
      accept={{
        "text/plain": [".txt"],
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"],
        "application/pdf": [".pdf"],
      }}
      multiple={false}
      submitButtonText="Find Duplicates"
      submitButtonIcon={FileText}
      onSuccess={handleSuccess}
    >
      <DuplicatePreview duplicates={duplicates} />
    </ToolLayout>
  );
}
