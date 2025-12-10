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
    if (result.duplicates) {
      setDuplicates(result.duplicates);
    }
  };

  return (
    <ToolLayout
      title="Text Duplicate Finder"
      description="Find duplicate text lines in Word documents (.docx)."
      actionEndpoint="/api/word/duplicates"
      accept={{
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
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
