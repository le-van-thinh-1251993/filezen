"use client";

import { ToolLayout } from "@/components/tool-layout"; // Import khung sườn
import { Shuffle } from "lucide-react"; // Import icon

export default function MergePdfPage() {
  return (
    <ToolLayout
      title="Merge PDF Files"
      description="Combine multiple PDFs into one unified document with just one click."
      actionEndpoint="/api/pdf/merge"
      accept={{ "application/pdf": [".pdf"] }}
      multiple={true} // Cho phép chọn nhiều file
      submitButtonText="Merge PDFs"
      submitButtonIcon={Shuffle}
    />
  );
}