"use client";

import { ToolLayout } from "@/components/tool-layout";
import { FileUp } from "lucide-react";
import { useCompress } from "@/features/pdf/useCompress";
import PdfPreview from "@/features/pdf/components/PdfPreview";
import PdfCompressControls from "@/features/pdf/components/PdfCompressControls";

export default function CompressPdfPage() {
  const { endpoint } = useCompress();

  return (
    <ToolLayout
      title="Compress PDF"
      description="Reduce the file size of your PDF while optimizing for maximal quality."
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText="Compress PDF"
      submitButtonIcon={FileUp}
      actionEndpoint={endpoint}
    >
      <PdfPreview />
      <PdfCompressControls />
    </ToolLayout>
  );
}