"use client";

import { resizeImage } from "@/lib/actions";
import { ToolLayout } from "@/components/tool-layout";
import { Scaling } from "lucide-react"; // <--- SỬA Ở ĐÂY: Dùng icon Scaling thay vì AspectRatio
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function ResizeImagePage() {
  return (
    <ToolLayout
      title="Resize Image"
      description="Resize an image by defining new dimensions in pixels."
      action={resizeImage}
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
      multiple={false}
      submitButtonText="Resize Image"
      submitButtonIcon={Scaling} // <--- SỬA Ở ĐÂY LUÔN
    >
      <div className="space-y-4 bg-white p-4 rounded-lg border shadow-sm">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="width" className="text-base font-semibold">Width (px)</Label>
            <Input id="width" name="width" type="number" placeholder="e.g., 1920" className="h-12 text-lg" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="height" className="text-base font-semibold">Height (px)</Label>
            <Input id="height" name="height" type="number" placeholder="e.g., 1080" className="h-12 text-lg" required />
          </div>
        </div>
      </div>
    </ToolLayout>
  );
}