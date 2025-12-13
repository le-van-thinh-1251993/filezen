"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";

export default function ImageToPdfPage() {
  const { t } = useLanguage();
  return (
    <ToolLayout
      title={t['tools.image.toPdf.title'] || 'Image to PDF'}
      description={t['tools.image.toPdf.description'] || 'Combine multiple images (JPG, PNG, WebP) into a single PDF document. Each image becomes one page.'}
      detailedDescription={t['tools.image.toPdf.detailedDescription'] || ''}
      accept={{
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/webp": [".webp"],
      }}
      actionEndpoint="/api/image/to-pdf"
      multiple={true}
      submitButtonText={t['tools.image.toPdf.submit'] || 'Convert to PDF'}
    />
  );
}
