"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useState } from "react";
import WordPreview from "@/features/word/components/WordPreview";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy } from "lucide-react";
import { toast } from "sonner";

export default function WordToHtmlPage() {
  const [htmlContent, setHtmlContent] = useState<string>("");

  const handleSuccess = (result: any) => {
    if (result.result) {
      setHtmlContent(result.result);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(htmlContent);
      toast.success("HTML copied to clipboard!");
    } catch {
      toast.error("Failed to copy HTML");
    }
  };

  return (
    <div className="space-y-6">
      <ToolLayout
        title="Word to HTML"
        description="Convert Word documents (.docx) to HTML format. Extract content as web-ready HTML code."
        accept={{
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
        }}
        actionEndpoint="/api/word/to-html"
        multiple={false}
        submitButtonText="Convert to HTML"
        onSuccess={handleSuccess}
      />
      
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
    </div>
  );
}
