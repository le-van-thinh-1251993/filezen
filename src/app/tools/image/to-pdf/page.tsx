"use client";

import { ToolLayout } from "@/components/tool-layout";

export default function ImageToPdfPage() {
  return (
    <ToolLayout
      title="Image to PDF"
      description="Combine multiple images (JPG, PNG, WebP) into a single PDF document. Each image becomes one page."
      accept={{
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/webp": [".webp"],
      }}
      actionEndpoint="/api/image/to-pdf"
      multiple={true}
      submitButtonText="Convert to PDF"
    />
  );
}
