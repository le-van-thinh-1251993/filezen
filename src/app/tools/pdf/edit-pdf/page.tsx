"use client";

import { editPdf } from "@/lib/actions";
import { ToolLayout } from "@/components/tool-layout";
import { RotateCw, FilePenLine } from "lucide-react"; // Icon xoay và sửa
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function EditPdfPage() {
  return (
    <ToolLayout
      title="Edit PDF (Rotate)"
      description="Rotate your PDF pages permanently to correct orientation."
      action={editPdf}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText="Apply Changes"
      submitButtonIcon={FilePenLine}
    >
      {/* --- INPUT CHỌN GÓC XOAY --- */}
      <div className="space-y-3 bg-white p-5 rounded-xl border shadow-sm">
        <Label className="text-base font-semibold flex items-center gap-2">
          <RotateCw className="w-4 h-4" /> Rotation Direction
        </Label>
        <Select name="rotation" defaultValue="90">
          <SelectTrigger className="h-12 text-lg">
            <SelectValue placeholder="Select rotation" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="90">Rotate Right 90° (Clockwise)</SelectItem>
            <SelectItem value="180">Rotate 180° (Upside Down)</SelectItem>
            <SelectItem value="270">Rotate Left 90° (Counter Clockwise)</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </ToolLayout>
  );
}