"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { FileSpreadsheet } from "lucide-react";
import ExcelPreview from "@/features/excel/components/ExcelPreview";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";

export default function ExcelToCsvPage() {
  const [outputFormat, setOutputFormat] = useState("csv");

  const getActionEndpoint = () => {
    switch (outputFormat) {
      case "csv":
        return "/api/excel/convert";
      case "json":
        return "/api/excel/to-json";
      case "pdf":
        return "/api/excel/to-pdf";
      case "html":
        return "/api/tools/excel/to-html";
      case "word":
        return "/api/excel/to-word";
      case "text":
        return "/api/word/convert";
      default:
        return "/api/excel/convert";
    }
  };

  const getSubmitButtonText = () => {
    const formatNames: Record<string, string> = {
      csv: "CSV",
      json: "JSON",
      pdf: "PDF",
      html: "HTML",
      word: "Word",
      text: "Text",
    };
    return `Convert to ${formatNames[outputFormat]}`;
  };

  return (
    <ToolLayout
      title="Excel Converter"
      description="Convert your spreadsheet (.xlsx, .xls) files to CSV, JSON, PDF, HTML, Word, or Text format."
      actionEndpoint={getActionEndpoint()}
      accept={{ 
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={false}
      submitButtonText={getSubmitButtonText()}
      submitButtonIcon={FileSpreadsheet}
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
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="cursor-pointer">CSV (.csv)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="cursor-pointer">JSON (.json)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="pdf" id="pdf" />
                <Label htmlFor="pdf" className="cursor-pointer">PDF (.pdf)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="html" id="html" />
                <Label htmlFor="html" className="cursor-pointer">HTML (.html)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="word" id="word" />
                <Label htmlFor="word" className="cursor-pointer">Word (.docx)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="text" id="text" />
                <Label htmlFor="text" className="cursor-pointer">Text (.txt)</Label>
              </div>
            </RadioGroup>
            <input type="hidden" name="outputFormat" value={outputFormat} />
          </div>
        </CardContent>
      </Card>
      <ExcelPreview fileUrl={undefined} />
    </ToolLayout>
  );
}