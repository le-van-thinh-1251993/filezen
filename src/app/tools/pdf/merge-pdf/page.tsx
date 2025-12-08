"use client";

import { ToolLayout } from "@/components/tool-layout";
import { Combine } from "lucide-react";
import { useMerge } from "@/features/pdf/useMerge";
import PdfPreview from "@/features/pdf/components/PdfPreview";
import PdfMergeControls from "@/features/pdf/components/PdfMergeControls";
import { FileUpload } from "@/components/file-upload";

export default function MergePdfPage() {
  const { endpoint } = useMerge();

  return (
    <ToolLayout
      title="Merge PDF"
      description="Combine multiple PDF files into a single, organized document."
      accept={{ "application/pdf": [".pdf"] }}
      multiple={true} // Allow multiple files
      submitButtonText="Merge PDFs"
      submitButtonIcon={Combine}
      actionEndpoint={endpoint}
    >
      {/* Preview (will render when a file is available) */}
      <PdfPreview />
      <PdfMergeControls />
    </ToolLayout>
  );
}