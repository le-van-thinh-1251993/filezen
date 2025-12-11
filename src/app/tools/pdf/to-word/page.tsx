"use client";

import { ToolLayout } from "@/components/tool-layout";
// import { FileDown } from "lucide-react";

export default function PdfToWordPage() {
  return (
    <ToolLayout
      title="PDF to Word"
      description="Convert PDF files to editable Word documents (.docx). Extract text content from your PDFs."
      accept={{
        "application/pdf": [".pdf"],
      }}
      actionEndpoint="/api/pdf/to-word"
      multiple={false}
      submitButtonText="Convert to Word"
    />
  );
}
