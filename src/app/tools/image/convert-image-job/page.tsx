"use client";

import { JobBasedToolLayout } from "@/components/job-based-tool-layout";
import { ArrowRightLeft } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function ConvertImagePageJob() {
  const { t } = useLanguage();
  const [format, setFormat] = useState<string>("png");

  return (
    <JobBasedToolLayout
      title={t['tools.image.convert.title'] || 'Convert Image (Job-based)'}
      description={t['tools.image.convert.description'] || 'Convert your images to JPG, PNG, or WEBP format.'}
      tool="image-convert"
      accept={{ "image/*": [".jpg", ".jpeg", ".png", ".webp", ".gif"] }}
      multiple={false}
      submitButtonText={t['tools.image.convert.submit'] || 'Convert Image'}
      defaultParams={{ format }}
    >
      <div className="space-y-2">
        <Label htmlFor="format">Output Format</Label>
        <Select value={format} onValueChange={setFormat}>
          <SelectTrigger id="format">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="jpg">JPG</SelectItem>
            <SelectItem value="png">PNG</SelectItem>
            <SelectItem value="webp">WEBP</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </JobBasedToolLayout>
  );
}
