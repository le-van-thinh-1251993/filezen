"use client";
import { ToolLayout } from "@/components/tool-layout";
import { FileCode, ArrowRightLeft } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import TextPreview from "@/features/text/components/TextPreview";

export default function Base64Page() {
  return (
    <ToolLayout
      title="Base64 Encode/Decode"
      description="Encode text to Base64 or decode Base64 strings back to text."
      actionEndpoint="/api/text/base64"
      accept={{}} // Không cần upload file
      multiple={false}
      submitButtonText="Process Text"
      submitButtonIcon={ArrowRightLeft}
    >
      {/* This file was already fixed in a previous step, but I'm including it for completeness as requested. */}
      {/* No changes needed here as it already uses the Card component. */}
      <Card>
        <CardContent className="p-6 space-y-6">
          {/* Chọn chế độ: Mã hóa hay Giải mã */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Mode</Label>
            <RadioGroup defaultValue="encode" name="action" className="flex gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="encode" id="encode" />
                <Label htmlFor="encode" className="cursor-pointer">Encode (Text → Base64)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="decode" id="decode" />
                <Label htmlFor="decode" className="cursor-pointer">Decode (Base64 → Text)</Label>
              </div>
            </RadioGroup>
          </div>

          {/* Ô nhập liệu */}
          <div className="space-y-2">
            <Label htmlFor="text" className="text-base font-semibold">Input Content</Label>
            <Textarea 
              name="text" 
              placeholder="Paste your text here..." 
              className="min-h-[150px] font-mono text-sm"
              required
            />
            <TextPreview content={undefined} />
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}