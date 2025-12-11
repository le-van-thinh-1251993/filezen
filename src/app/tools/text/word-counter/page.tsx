"use client";

import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";

export default function WordCounterPage() {
  const [result, setResult] = useState<string>("");

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">Word Counter</h1>
          <p className="text-muted-foreground">
            Count words, characters, sentences from text or files (.txt, .docx, .xlsx, .pdf)
          </p>
        </div>

        <Card>
          <CardContent className="pt-6">
            <ToolLayout
              title=""
              description=""
              accept={{
                "text/plain": [".txt"],
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
                "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
                "application/vnd.ms-excel": [".xls"],
                "application/pdf": [".pdf"],
              }}
              actionEndpoint="/api/text/word-counter"
              submitButtonText="Count Words"
              multiple={false}
              onSuccess={(data) => {
                console.log("Word counter result:", data);
                if (data.text) {
                  setResult(data.text);
                } else if (data.error) {
                  console.error("Word counter error:", data.error);
                }
              }}
            />
          </CardContent>
        </Card>

        {result && (
          <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950">
            <CardContent className="pt-6">
              <pre className="whitespace-pre-wrap font-mono text-sm leading-loose text-gray-900 dark:text-gray-100">
                {result}
              </pre>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
