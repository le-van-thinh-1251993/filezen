"use client";
import { ToolLayout } from "@/components/tool-layout";
import { FileText } from "lucide-react";
import WordPreview from "@/features/word/components/WordPreview";

export default function ConvertWordPage() {
  return (
    <ToolLayout
      title="Word to Text"
      description="Extract text content from your Microsoft Word documents (.docx)."
      actionEndpoint="/api/word/convert"
      accept={{ 
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] 
      }}
      multiple={false}
      submitButtonText="Extract Text"
      submitButtonIcon={FileText}
    >
      <WordPreview text={undefined} />
    </ToolLayout>
  );
}