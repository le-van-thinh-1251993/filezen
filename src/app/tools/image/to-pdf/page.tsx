"use client";

import { useState, useMemo } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";

export default function ImageToPdfPage() {
  const { t } = useLanguage();
  const [outputFormat, setOutputFormat] = useState("pdf");

  const actionEndpoint = useMemo(() => {
    switch (outputFormat) {
      case "pdf":
        return "/api/image/to-pdf";
      case "word":
        return "/api/image/to-word";
      case "excel":
        return "/api/image/to-excel";
      case "html":
        return "/api/image/to-html";
      default:
        return "/api/image/to-pdf";
    }
  }, [outputFormat]);

  const submitButtonText = useMemo(() => {
    const formatNames: Record<string, string> = {
      pdf: "PDF",
      word: "Word",
      excel: "Excel",
      html: "HTML",
    };
    return `Convert to ${formatNames[outputFormat]}`;
  }, [outputFormat]);

  return (
    <ToolLayout
      title={t['tools.image.toPdf.title'] || 'Image Converter'}
      description={t['tools.image.toPdf.description'] || 'Convert multiple images (JPG, PNG, WebP) to PDF, Word, Excel, or HTML format. Each image becomes one page.'}
      detailedDescription={t['tools.image.toPdf.detailedDescription'] || ''}
      accept={{
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/webp": [".webp"],
      }}
      actionEndpoint={actionEndpoint}
      multiple={true}
      submitButtonText={submitButtonText}
    >
      <Card>
        <CardContent className="p-6 space-y-4">
          <div className="space-y-3">
            <Label className="text-base font-semibold">Output Format</Label>
            <RadioGroup
              value={outputFormat}
              onValueChange={setOutputFormat}
              name="outputFormat"
              className="flex flex-wrap gap-x-6 gap-y-3"
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="pdf" />
                <Label htmlFor="pdf" className="cursor-pointer">PDF (.pdf)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="word" id="word" />
                <Label htmlFor="word" className="cursor-pointer">Word (.docx)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="excel" id="excel" />
                <Label htmlFor="excel" className="cursor-pointer">Excel (.xlsx)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="html" id="html" />
                <Label htmlFor="html" className="cursor-pointer">HTML (.html)</Label>
              </div>
            </RadioGroup>
            <input type="hidden" name="outputFormat" value={outputFormat} />
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}
