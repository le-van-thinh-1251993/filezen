"use client";

import { ToolLayout } from "@/components/tool-layout";
import { FileUp } from "lucide-react";
import { useCompress } from "@/features/pdf/useCompress";
import PdfPreview from "@/features/pdf/components/PdfPreview";
import PdfCompressControls from "@/features/pdf/components/PdfCompressControls";
import { useLanguage } from "@/components/language-context";

export default function CompressPdfPage() {
  const { endpoint } = useCompress();
  const { t } = useLanguage();

  return (
    <ToolLayout
      title={t['tools.pdf.compress.title'] || 'Compress PDF'}
      description={t['tools.pdf.compress.description'] || 'Reduce the file size of your PDF while optimizing for maximal quality.'}
      detailedDescription={t['tools.pdf.compress.detailedDescription'] || ''}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText={t['tools.pdf.compress.submit'] || 'Compress PDF'}
      submitButtonIcon={FileUp}
      actionEndpoint={endpoint}
    >
      <PdfPreview />
      <PdfCompressControls />
    </ToolLayout>
  );
}