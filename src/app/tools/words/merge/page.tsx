"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";

export default function MergeWordPage() {
  const { t } = useLanguage();
  return (
    <ToolLayout
      title={t['tools.word.merge.title'] || 'Merge Word Documents'}
      description={t['tools.word.merge.description'] || 'Combine multiple Word (.docx) files into a single document. Documents are merged in upload order.'}
      detailedDescription={t['tools.word.merge.detailedDescription'] || ''}
      accept={{
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
      }}
      actionEndpoint="/api/word/merge"
      multiple={true}
      submitButtonText={t['tools.word.merge.submit'] || 'Merge Documents'}
    />
  );
}
