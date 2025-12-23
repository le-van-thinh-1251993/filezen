"use client";

import ClientDuplicateFinder from "@/features/text/components/ClientDuplicateFinder";
import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ClientDuplicatePage() {
  const { t } = useLanguage();
  return (
    <ToolLayout
      title={t['tools.text.clientDuplicate.title'] || 'Client-Side Text Duplicate Finder'}
      description={t['tools.text.clientDuplicate.description'] || 'Find duplicate text lines in documents using client-side processing. No data is sent to the server. Supports .txt, .docx, .xlsx, .pdf files.'}
      accept={{}}
      multiple={false}
    >
      <ClientDuplicateFinder />
    </ToolLayout>
  );
}