"use client";

import { useState, useEffect } from "react";
import { Copy } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function WordToHTMLPage() {
  const { t } = useLanguage();
  const [processor, setProcessor] = useState<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/word').then(({ WordToHTMLProcessor }) => {
      setProcessor(new WordToHTMLProcessor());
    });
  }, []);

  if (!processor) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.word.toHtml.title'] || 'Word to HTML'}
      description={t['tools.word.toHtml.description'] || 'Convert Word documents to HTML.'}
      processor={processor}
      accept={{
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"]
      }}
      multiple={false}
      submitButtonText={t['tools.word.toHtml.submit'] || 'Convert to HTML'}
      submitButtonIcon={Copy}
      downloadFilename="document"
    />
  );
}
