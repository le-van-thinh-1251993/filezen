"use client";

import { JobBasedToolLayout } from "@/components/job-based-tool-layout";
import { ArrowsUpFromLine } from "lucide-react";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function ResizeImagePageJob() {
  const { t } = useLanguage();
  const [width, setWidth] = useState<string>("800");
  const [height, setHeight] = useState<string>("600");
  const [maintainRatio, setMaintainRatio] = useState<string>("true");

  return (
    <JobBasedToolLayout
      title={t['tools.image.resize.title'] || 'Resize Image (Job-based)'}
      description={t['tools.image.resize.description'] || 'Resize an image by defining new dimensions in pixels.'}
      tool="image-resize"
      accept={{ "image/*": [".jpg", ".jpeg", ".png", ".webp"] }}
      multiple={false}
      submitButtonText={t['tools.image.resize.submit'] || 'Resize Image'}
      defaultParams={{ width: parseInt(width), height: parseInt(height), maintainRatio: maintainRatio === "true" }}
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="width">Width (px)</Label>
            <Input
              id="width"
              type="number"
              placeholder="800"
              value={width}
              onChange={(e) => setWidth(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="height">Height (px)</Label>
            <Input
              id="height"
              type="number"
              placeholder="600"
              value={height}
              onChange={(e) => setHeight(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="maintain-ratio">Maintain Aspect Ratio</Label>
          <Select value={maintainRatio} onValueChange={setMaintainRatio}>
            <SelectTrigger id="maintain-ratio">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="true">Yes</SelectItem>
              <SelectItem value="false">No</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </JobBasedToolLayout>
  );
}
