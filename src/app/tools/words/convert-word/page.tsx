"use client";

import { convertWordToText } from "@/lib/actions"; // Phải import đúng tên hàm
import { ToolLayout } from "@/components/tool-layout";
import { FileText } from "lucide-react";

export default function ConvertWordPage() {
  return (
    <ToolLayout
      title="Word to Text"
      description="Extract text content from your Microsoft Word documents (.docx)."
      action={convertWordToText}
      accept={{ 
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"] 
      }}
      multiple={false}
      submitButtonText="Extract Text"
      submitButtonIcon={FileText}
    />
  );
}