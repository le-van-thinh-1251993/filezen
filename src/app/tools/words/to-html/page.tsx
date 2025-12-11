"use client";

import { ToolLayout } from "@/components/tool-layout";
import { useState } from "react";
import WordPreview from "@/features/word/components/WordPreview";
import { Card, CardContent } from "@/components/ui/card";

export default function WordToHtmlPage() {
  const [htmlContent, setHtmlContent] = useState<string>("");

  const handleSuccess = (result: any) => {
    if (result.text) {
      setHtmlContent(result.text);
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
          <CardContent className="pt-6">
            <WordPreview text={htmlContent} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
