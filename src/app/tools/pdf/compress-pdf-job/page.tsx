"use client";

import { JobBasedToolLayout } from "@/components/job-based-tool-layout";
import { FileArchive } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function CompressPdfPageJob() {
  const { t } = useLanguage();
  const [quality, setQuality] = useState<string>("medium");

  return (
    <JobBasedToolLayout
      title={t['tools.pdf.compress.title'] || 'Compress PDF (Job-based)'}
      description={t['tools.pdf.compress.description'] || 'Reduce the file size of your PDF while optimizing for quality.'}
      tool="pdf-compress"
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText={t['tools.pdf.compress.submit'] || 'Compress PDF'}
      defaultParams={{ quality }}
    >
      <div className="space-y-2">
        <Label htmlFor="quality">Compression Quality</Label>
        <Select value={quality} onValueChange={setQuality}>
          <SelectTrigger id="quality">
            <SelectValue placeholder="Select quality" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="low">Low (Smallest file size)</SelectItem>
            <SelectItem value="medium">Medium (Balanced)</SelectItem>
            <SelectItem value="high">High (Best quality)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </JobBasedToolLayout>
  );
}
