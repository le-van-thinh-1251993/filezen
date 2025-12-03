"use client";

import { editImage } from "@/lib/actions";
import { ToolLayout } from "@/components/tool-layout";
import { SlidersHorizontal } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch"; // Cần cài switch nếu chưa có
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function EditImagePage() {
  return (
    <ToolLayout
      title="Edit Image"
      description="Rotate, flip, or apply filters to your photos."
      action={editImage}
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
      multiple={false}
      submitButtonText="Process Image"
      submitButtonIcon={SlidersHorizontal}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-white p-6 rounded-xl border shadow-sm">
        
        {/* 1. Xoay ảnh */}
        <div className="space-y-2">
          <Label className="font-semibold">Rotate</Label>
          <Select name="rotate" defaultValue="0">
            <SelectTrigger className="h-11">
              <SelectValue placeholder="No Rotation" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="0">No Rotation</SelectItem>
              <SelectItem value="90">90° Clockwise</SelectItem>
              <SelectItem value="180">180°</SelectItem>
              <SelectItem value="270">90° Counter Clockwise</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* 2. Các tùy chọn bật tắt (Switch) */}
        <div className="flex flex-col gap-4 justify-center">
          
          {/* Lật ngang (Mirror) */}
          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50">
            <Label htmlFor="flip" className="cursor-pointer">Flip Horizontal (Mirror)</Label>
            {/* Dùng input checkbox ẩn để gửi form data đơn giản */}
            <input type="checkbox" name="flip" id="flip" className="w-5 h-5 accent-red-600 cursor-pointer" />
          </div>

          {/* Đen trắng */}
          <div className="flex items-center justify-between p-3 border rounded-lg hover:bg-slate-50">
            <Label htmlFor="grayscale" className="cursor-pointer">Black & White</Label>
            <input type="checkbox" name="grayscale" id="grayscale" className="w-5 h-5 accent-red-600 cursor-pointer" />
          </div>

        </div>
      </div>
    </ToolLayout>
  );
}