"use client";

import { JobBasedToolLayout } from "@/components/job-based-tool-layout";
import { Combine } from "lucide-react";
import { useLanguage } from "@/components/language-context";

export default function MergePdfPageJob() {
  const { t } = useLanguage();

  return (
    <JobBasedToolLayout
      title={t['tools.pdf.merge.title'] || 'Merge PDF (Job-based)'}
      description={t['tools.pdf.merge.description'] || 'Combine multiple PDF files into a single document.'}
      tool="pdf-merge"
      accept={{ "application/pdf": [".pdf"] }}
      multiple={true}
      submitButtonText={t['tools.pdf.merge.submit'] || 'Merge PDFs'}
    />
  );
}
