"use client";

import { mergePdf } from "@/lib/actions";
import { ToolLayout } from "@/components/tool-layout";
import { Combine } from "lucide-react";

export default function MergePdfPage() {
  return (
    <ToolLayout
      title="Merge PDF"
      description="Combine multiple PDF files into a single, organized document."
      action={mergePdf}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={true} // Allow multiple files
      submitButtonText="Merge PDFs"
      submitButtonIcon={Combine}
    />
  );
}