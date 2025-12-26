"use client";

import { ToolLayout } from "@/components/tool-layout";
import { MergeIcon } from "@/components/custom-icons";
import { useMerge } from "@/features/pdf/useMerge";
import PdfPreview from "@/features/pdf/components/PdfPreview";
import PdfMergeControls from "@/features/pdf/components/PdfMergeControls";
import { useLanguage } from "@/components/language-context";

export default function MergePdfPage() {
  const { endpoint } = useMerge();
  const { t } = useLanguage();

  return (
    <ToolLayout
      title={t['tools.pdf.merge.title'] || 'Merge PDF'}
      description={t['tools.pdf.merge.description'] || 'Combine multiple PDF files into a single, organized document.'}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={true} // Allow multiple files
      submitButtonText={t['tools.pdf.merge.submit'] || 'Merge PDFs'}
      submitButtonIcon={MergeIcon}
      actionEndpoint={endpoint}
      alwaysRenderChildren={true} // Always show controls even before file upload
    >
      {/* Preview (will render when a file is available) */}
      <PdfPreview />
      <PdfMergeControls />
    </ToolLayout>
  );
}