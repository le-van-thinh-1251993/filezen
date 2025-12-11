"use client";

import { ToolLayout } from "@/components/tool-layout";
import { FileCode } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { toast } from "sonner";
import { useState } from "react";
import WordPreview from "@/features/word/components/WordPreview";

export default function ExcelToHtmlPage() {
  const [includeStyles, setIncludeStyles] = useState(true);
  const [htmlPreview, setHtmlPreview] = useState<string>("");

  const handleSuccess = (result: any) => {
    if (result.result) {
      setHtmlPreview(result.result);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(htmlPreview);
      toast.success("HTML copied to clipboard!");
    } catch {
      toast.error("Failed to copy HTML");
    }
  };

  return (
    <div className="space-y-6">
      <ToolLayout
        title="Excel to HTML"
        description="Convert Excel spreadsheets to HTML tables"
        actionEndpoint="/api/tools/excel/to-html"
        accept={{
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
          "application/vnd.ms-excel": [".xls"],
        }}
        multiple={false}
        submitButtonText="Convert to HTML"
        submitButtonIcon={FileCode}
        onSuccess={handleSuccess}
      >
        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="includeStyles"
                checked={includeStyles}
                onCheckedChange={(checked) => setIncludeStyles(checked as boolean)}
              />
              <Label
                htmlFor="includeStyles"
                className="cursor-pointer font-normal"
              >
                Include CSS styling (recommended)
              </Label>
            </div>
            <input type="hidden" name="includeStyles" value={includeStyles ? "true" : "false"} />
          </CardContent>
        </Card>
      </ToolLayout>

      {htmlPreview && (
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
            <WordPreview text={htmlPreview} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
