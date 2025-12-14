"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";

export default function ExcelToPdfPage() {
  const { t } = useLanguage();
  const [outputFormat, setOutputFormat] = useState("pdf");

  const getActionEndpoint = () => {
    switch (outputFormat) {
      case "pdf":
        return "/api/excel/to-pdf";
      case "word":
        return "/api/excel/to-word";
      case "html":
        return "/api/tools/excel/to-html";
      case "csv":
        return "/api/excel/convert";
      case "json":
        return "/api/excel/to-json";
      case "text":
        return "/api/word/convert"; // Reuse word convert endpoint
      default:
        return "/api/excel/to-pdf";
    }
  };

  const getSubmitButtonText = () => {
    const formatNames: Record<string, string> = {
      pdf: "PDF",
      word: "Word",
      html: "HTML",
      csv: "CSV",
      json: "JSON",
      text: "Text",
    };
    return `Convert to ${formatNames[outputFormat]}`;
  };

  return (
    <ToolLayout
      title={t['tools.excel.toPdf.title'] || 'Excel Converter'}
      description={t['tools.excel.toPdf.description'] || 'Convert Excel spreadsheets (.xlsx, .xls, .csv) to PDF, Word, HTML, CSV, JSON, or Text format.'}
      detailedDescription={t['tools.excel.toPdf.detailedDescription'] || ''}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"],
        "text/csv": [".csv"],
      }}
      actionEndpoint={getActionEndpoint()}
      multiple={false}
      submitButtonText={getSubmitButtonText()}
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
                <RadioGroupItem value="html" id="html" />
                <Label htmlFor="html" className="cursor-pointer">HTML (.html)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="csv" id="csv" />
                <Label htmlFor="csv" className="cursor-pointer">CSV (.csv)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="json" id="json" />
                <Label htmlFor="json" className="cursor-pointer">JSON (.json)</Label>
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
    </ToolLayout>
  );
}
