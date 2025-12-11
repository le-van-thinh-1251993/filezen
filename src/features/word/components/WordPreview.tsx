"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface WordPreviewProps {
  text?: string;
}

export default function WordPreview({ text }: WordPreviewProps) {
  if (!text) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">No content to preview</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preview</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-96 w-full overflow-auto">
          <pre className="whitespace-pre-wrap text-sm font-mono">
            {text}
          </pre>
        </div>
      </CardContent>
    </Card>
  );
}