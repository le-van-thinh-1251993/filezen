"use client";

import { compressImage } from "@/lib/actions"; // Gọi đúng hàm compressImage
import { ToolLayout } from "@/components/tool-layout";
import { Minimize2 } from "lucide-react"; // Icon nén nhỏ lại
import { Label } from "@/components/ui/label";
import { useState } from "react";

export default function CompressImagePage() {
  const [quality, setQuality] = useState(80); // State để hiển thị số % chất lượng

  return (
    <ToolLayout
      title="Compress Image"
      description="Reduce image file size while maintaining good quality."
      action={compressImage}
      // Chấp nhận file ảnh
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
      multiple={false}
      submitButtonText={`Compress to ${quality}% Quality`}
      submitButtonIcon={Minimize2}
    >
      {/* --- INPUT CHỌN CHẤT LƯỢNG (Thanh trượt) --- */}
      <div className="space-y-4 bg-white p-6 rounded-lg border shadow-sm">
        <div className="flex justify-between items-center">
            <Label className="text-base font-semibold">Image Quality: <span className="text-red-600">{quality}%</span></Label>
            <span className="text-xs text-muted-foreground">(Lower % = Smaller file size)</span>
        </div>
        
        {/* Input dạng thanh trượt (Range) từ 10% đến 100% */}
        <input
          type="range"
          name="quality"
          min="10"
          max="100"
          value={quality}
          onChange={(e) => setQuality(Number(e.target.value))}
          className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-600"
        />
        
        <div className="flex justify-between text-xs font-medium text-gray-500">
            <span>Low Quality (Smallest)</span>
            <span>Best Quality (Largest)</span>
        </div>
      </div>
      {/* --------------------------------------------- */}
    </ToolLayout>
  );
}