"use client";

import { useRef, useEffect } from "react";
import { Image } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";

export default function PDFToImagePage() {
  const { t } = useLanguage();
  const processorRef = useRef<any>(null);

  useEffect(() => {
    import('@/lib/client-processing/processors/pdf').then(({ PDFToImageProcessor }) => {
      processorRef.current = new PDFToImageProcessor();
    });
  }, []);

  if (!processorRef.current) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.pdf.toImage.title'] || 'PDF to Image'}
      description={t['tools.pdf.toImage.description'] || 'Convert PDF pages to high-quality images.'}
      processor={processorRef.current}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText={t['tools.pdf.toImage.submit'] || 'Convert to Images'}
      submitButtonIcon={Image}
      downloadFilename="pdf-images"
      processOptions={{ format: 'png', quality: 1.0 }}
    >
      <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-lg text-sm text-blue-700 dark:text-blue-300">
        <p>Each page of your PDF will be converted to a separate image file. If there are multiple pages, you will download a ZIP file containing all images.</p>
      </div>
    </ClientToolLayout>
  );
}
