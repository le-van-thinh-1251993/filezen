"use client";

import { ToolLayout } from "@/components/tool-layout";
import { Scissors } from "lucide-react";
import { useSplit } from "@/features/pdf/useSplit";
import PdfPreview from "@/features/pdf/components/PdfPreview";
import PdfSplitControls from "@/features/pdf/components/PdfSplitControls";

export default function SplitPdfPage() {
  const { endpoint } = useSplit();

  return (
    <ToolLayout
      title="Split PDF"
      description="Extract specific pages from your PDF file instantly."
      actionEndpoint={endpoint}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText="Split PDF"
      submitButtonIcon={Scissors}
    >
      <PdfPreview />
      <PdfSplitControls />
    </ToolLayout>
  );
}