"use client";

import { convertImage } from "@/lib/actions"; // 1. Import đúng hàm convertImage
import { ToolLayout } from "@/components/tool-layout";
import { FileImage } from "lucide-react"; // Đổi icon cho hợp lý
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function ConvertImagePage() { // 2. Đổi tên component cho đúng
  return (
    <ToolLayout
      title="Convert Image"
      description="Convert your images to JPG, PNG, or WEBP format."
      action={convertImage} // 3. Gọi hàm action vừa viết
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }} // 4. Sửa accept đúng chuẩn ảnh
      multiple={false}
      submitButtonText="Convert Now"
      submitButtonIcon={FileImage}
    >
      {/* --- PHẦN CHỌN ĐỊNH DẠNG (Input phụ) --- */}
      <div className="space-y-2 bg-white p-4 rounded-lg border shadow-sm">
        <Label className="text-base font-semibold">Convert to:</Label>
        <Select name="format" defaultValue="png">
          <SelectTrigger className="h-12 text-lg">
            <SelectValue placeholder="Select format" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="png">PNG</SelectItem>
            <SelectItem value="jpg">JPG</SelectItem>
            <SelectItem value="webp">WEBP</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {/* ----------------------------------------- */}
    </ToolLayout>
  );
}