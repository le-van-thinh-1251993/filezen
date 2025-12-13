"use client";

import { ToolLayout } from "@/components/tool-layout";
import { Scissors } from "lucide-react";
import { useSplit } from "@/features/pdf/useSplit";
import PdfPreview from "@/features/pdf/components/PdfPreview";
import PdfSplitControls from "@/features/pdf/components/PdfSplitControls";
import { useLanguage } from "@/components/language-context";

export default function SplitPdfPage() {
  const { endpoint } = useSplit();
  const { t } = useLanguage();

  return (
    <ToolLayout
      title={t['tools.pdf.split.title'] || 'Split PDF'}
      description={t['tools.pdf.split.description'] || 'Extract specific pages from your PDF file instantly.'}
      detailedDescription={t['tools.pdf.split.detailedDescription'] || ''}
      actionEndpoint={endpoint}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText={t['tools.pdf.split.submit'] || 'Split PDF'}
      submitButtonIcon={Scissors}
    >
      <PdfPreview />
      <PdfSplitControls />
    </ToolLayout>
  );
}