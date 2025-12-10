"use client";

import { JobBasedToolLayout } from "@/components/job-based-tool-layout";
import { Scissors } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function SplitPdfPageJob() {
  const { t } = useLanguage();
  const [pageRange, setPageRange] = useState<string>("1-3");

  return (
    <JobBasedToolLayout
      title={t['tools.pdf.split.title'] || 'Split PDF (Job-based)'}
      description={t['tools.pdf.split.description'] || 'Extract specific pages from your PDF file instantly.'}
      tool="pdf-split"
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText={t['tools.pdf.split.submit'] || 'Split PDF'}
      defaultParams={{ pageRange }}
    >
      <div className="space-y-2">
        <Label htmlFor="page-range">Page Range</Label>
        <Input
          id="page-range"
          placeholder="e.g., 1-3, 5, 7-9"
          value={pageRange}
          onChange={(e) => setPageRange(e.target.value)}
        />
        <p className="text-sm text-muted-foreground">
          Enter page numbers or ranges separated by commas (e.g., 1-3, 5, 7-9)
        </p>
      </div>
    </JobBasedToolLayout>
  );
}
