"use client";

import { mergePdf } from "@/lib/actions"; // Import đúng hàm Merge từ actions gốc
import { ToolLayout } from "@/components/tool-layout";
import { Shuffle } from "lucide-react";

export default function MergePdfPage() {
  return (
    <ToolLayout
      title="Merge PDF Files"
      description="Combine multiple PDF files into a single document."
      action={mergePdf}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={true} // Merge cần nhiều file
      submitButtonText="Merge PDF"
      submitButtonIcon={Shuffle}
    />
  );
}