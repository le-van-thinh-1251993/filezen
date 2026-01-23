"use client";

import { useState, useEffect } from "react";
import { Copy } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function TextDuplicatePage() {
  const { t } = useLanguage();
  const [processor, setProcessor] = useState<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/word').then(({ TextDuplicateProcessor }) => {
      setProcessor(new TextDuplicateProcessor());
    });
  }, []);

  if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.word.duplicate.title'] || 'Text Duplicate Finder'}
      description={t['tools.word.duplicate.description'] || 'Find duplicate lines in a Word document.'}
      processor={processor}
      accept={{
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
      }}
      multiple={false}
      submitButtonText={t['tools.word.duplicate.submit'] || 'Find Duplicates'}
      submitButtonIcon={Copy}
      downloadFilename="duplicates"
    />
  );
}
