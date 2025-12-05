"use client";

import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function PdfMergeControls() {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Label className="text-base font-semibold">Options</Label>
      </div>
      <div className="flex items-center gap-3">
        <Checkbox id="bookmarks" name="bookmarks" />
        <Label htmlFor="bookmarks">Generate bookmarks from file names</Label>
      </div>
    </div>
  );
}
