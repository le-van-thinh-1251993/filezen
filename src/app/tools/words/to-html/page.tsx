"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useState } from "react";
import WordPreview from "@/features/word/components/WordPreview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-context";

export default function WordToHtmlPage() {
  const { t } = useLanguage();
  const [outputFormat, setOutputFormat] = useState("html");
  const [htmlContent, setHtmlContent] = useState<string>("");
  const [textContent, setTextContent] = useState<string>("");

  const getActionEndpoint = () => {
    switch (outputFormat) {
      case "html":
        return "/api/word/to-html";
      case "pdf":
        return "/api/tools/word/to-pdf";
      case "excel":
        return "/api/word/to-excel";
      case "csv":
        return "/api/word/to-csv";
      case "text":
        return "/api/word/convert";
      default:
        return "/api/word/to-html";
    }
  };

  const getSubmitButtonText = () => {
    const formatNames: Record<string, string> = {
      html: "HTML",
      pdf: "PDF",
      excel: "Excel",
      csv: "CSV",
      text: "Text",
    };
    return `Convert to ${formatNames[outputFormat]}`;
  };

  const handleSuccess = (result: any) => {
    if (outputFormat === "html" && result.result) {
      setHtmlContent(result.result);
      setTextContent("");
    } else if (outputFormat === "text" && result.text) {
      setTextContent(result.text);
      setHtmlContent("");
    } else {
      setHtmlContent("");
      setTextContent("");
    }
  };

  const handleCopy = async () => {
    try {
      const textToCopy = htmlContent || textContent;
      await navigator.clipboard.writeText(textToCopy);
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="space-y-6">
      <ToolLayout
        title={t['tools.word.toHtml.title'] || 'Word Converter'}
        description={t['tools.word.toHtml.description'] || 'Convert Word documents (.docx) to HTML, PDF, Excel, CSV, or Text format.'}
        detailedDescription={t['tools.word.toHtml.detailedDescription'] || ''}
        accept={{
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
        }}
        actionEndpoint={getActionEndpoint()}
        multiple={false}
        submitButtonText={getSubmitButtonText()}
        onSuccess={handleSuccess}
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
                  <RadioGroupItem value="html" id="html" />
                  <Label htmlFor="html" className="cursor-pointer">HTML (.html)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pdf" id="pdf" />
                  <Label htmlFor="pdf" className="cursor-pointer">PDF (.pdf)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="excel" id="excel" />
                  <Label htmlFor="excel" className="cursor-pointer">Excel (.xlsx)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="csv" id="csv" />
                  <Label htmlFor="csv" className="cursor-pointer">CSV (.csv)</Label>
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
      
      {htmlContent && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>HTML Output</CardTitle>
              <Button onClick={handleCopy} variant="outline" size="sm">
                <Copy className="w-4 h-4 mr-2" />
                Copy HTML
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <WordPreview text={htmlContent} />
          </CardContent>
        </Card>
      )}

      {textContent && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Text Output</CardTitle>
              <Button onClick={handleCopy} variant="outline" size="sm">
                <Copy className="w-4 h-4 mr-2" />
                Copy Text
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <WordPreview text={textContent} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
