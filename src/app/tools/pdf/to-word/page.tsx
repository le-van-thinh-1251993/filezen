"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import WordPreview from "@/features/word/components/WordPreview";

export default function PdfToWordPage() {
  const { t } = useLanguage();
  const [outputFormat, setOutputFormat] = useState("word");
  const [textContent, setTextContent] = useState<string | undefined>(undefined);
  const [htmlContent, setHtmlContent] = useState<string | undefined>(undefined);

  const getActionEndpoint = () => {
    switch (outputFormat) {
      case "word":
        return "/api/pdf/to-word";
      case "excel":
        return "/api/pdf/to-excel";
      case "csv":
        return "/api/pdf/to-csv";
      case "html":
        return "/api/pdf/to-html";
      case "text":
        return "/api/pdf/to-text"; // PDF to Text endpoint
      default:
        return "/api/pdf/to-word";
    }
  };

  const getSubmitButtonText = () => {
    const formatNames: Record<string, string> = {
      word: "Word",
      excel: "Excel",
      csv: "CSV",
      html: "HTML",
      text: "Text",
    };
    return `Convert to ${formatNames[outputFormat]}`;
  };

  const handleSuccess = (result: any) => {
    // Clear previous content when format changes
    if (outputFormat === "text") {
      if (result.text || result.result) {
        setTextContent(result.text || result.result);
        setHtmlContent(undefined);
      }
    } else if (outputFormat === "html") {
      if (result.result) {
        setHtmlContent(result.result);
        setTextContent(undefined);
      }
    } else {
      setTextContent(undefined);
      setHtmlContent(undefined);
    }
  };

  const handleCopy = async (content: string) => {
    try {
      await navigator.clipboard.writeText(content);
      toast.success("Copied to clipboard!");
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="space-y-6">
      <ToolLayout
        title={t['tools.pdf.toWord.title'] || 'PDF Converter'}
        description={t['tools.pdf.toWord.description'] || 'Convert PDF files to various formats: Word, Excel, CSV, HTML, or Text. Extract content from your PDFs.'}
        detailedDescription={t['tools.pdf.toWord.detailedDescription'] || ''}
        accept={{
          "application/pdf": [".pdf"],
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
                onValueChange={(value) => {
                  setOutputFormat(value);
                  setTextContent(undefined);
                  setHtmlContent(undefined);
                }}
                name="outputFormat"
                className="flex flex-wrap gap-x-6 gap-y-3"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="word" id="word" />
                  <Label htmlFor="word" className="cursor-pointer">Word (.docx)</Label>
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
                  <RadioGroupItem value="html" id="html" />
                  <Label htmlFor="html" className="cursor-pointer">HTML (.html)</Label>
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

      {textContent && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Text Output</CardTitle>
              <Button onClick={() => handleCopy(textContent)} variant="outline" size="sm">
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

      {htmlContent && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>HTML Output</CardTitle>
              <Button onClick={() => handleCopy(htmlContent)} variant="outline" size="sm">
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
    </div>
  );
}
