"use client";

import { resizeImage } from "@/lib/actions";
import { ToolLayout } from "@/components/tool-layout";
import { Scaling } from "lucide-react"; // <--- SỬA Ở ĐÂY: Dùng icon Scaling thay vì AspectRatio
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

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
      {/* This file was already fixed in a previous step, but I'm including it for completeness as requested. */}
      {/* No changes needed here as it already uses the Card component. */}
      <Card>
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="width" className="text-base font-semibold">Width (px)</Label>
              <Input id="width" name="width" type="number" placeholder="e.g., 1920" className="h-12 text-lg" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="height" className="text-base font-semibold">Height (px)</Label>
              <Input id="height" name="height" type="number" placeholder="e.g., 1080" className="h-12 text-lg" required />
            </div>
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}