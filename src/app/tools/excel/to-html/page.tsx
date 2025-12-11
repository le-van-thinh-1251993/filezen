"use client";

import { ToolLayout } from "@/components/tool-layout";
import { FileCode } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { useState } from "react";

export default function ExcelToHtmlPage() {
  const [includeStyles, setIncludeStyles] = useState(true);
  const [htmlPreview, setHtmlPreview] = useState<string>("");

  const handleSuccess = (result: any) => {
    if (result.result) {
      setHtmlPreview(result.result);
    }
  };

  return (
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

              {htmlPreview && (
                <div className="space-y-2">
                  <Label className="text-base font-semibold">HTML Preview</Label>
                  <div className="border rounded-lg p-4 bg-muted/50 max-h-96 overflow-auto">
                    <iframe
                      srcDoc={htmlPreview}
                      className="w-full min-h-[300px] border-0"
                      title="HTML Preview"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </ToolLayout>
  );
}
