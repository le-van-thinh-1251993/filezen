"use client";
import { ToolLayout } from "@/components/tool-layout";
import { FileJson, Braces } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import TextPreview from "@/features/text/components/TextPreview";

export default function JsonBeautifyPage() {
  return (
    <ToolLayout
      title="JSON Beautify"
      description="Format and prettify your minified JSON code."
      actionEndpoint="/api/text/json-beautify"
      accept={{}} // Không cần file
      multiple={false}
      submitButtonText="Beautify JSON"
      submitButtonIcon={Braces}
    >
      {/* This file was already fixed in a previous step, but I'm including it for completeness as requested. */}
      {/* No changes needed here as it already uses the Card component. */}
      <Card>
        <CardContent className="p-6">
          <div className="space-y-2">
            <Label htmlFor="text" className="text-base font-semibold">Raw JSON</Label>
            <Textarea 
              name="text" 
              placeholder='{"key": "value", "array": [1,2,3]}' 
              className="min-h-[200px] font-mono text-sm"
              required
            />
            <TextPreview content={undefined} />
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}