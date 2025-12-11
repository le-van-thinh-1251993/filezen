"use client";

import { ToolLayout } from "@/components/tool-layout";

export default function MergeWordPage() {
  return (
    <ToolLayout
      title="Merge Word Documents"
      description="Combine multiple Word (.docx) files into a single document. Documents are merged in upload order."
      accept={{
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      }}
      actionEndpoint="/api/word/merge"
      multiple={true}
      submitButtonText="Merge Documents"
    />
  );
}
