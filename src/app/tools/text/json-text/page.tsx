"use client";
import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Braces } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import WordPreview from "@/features/word/components/WordPreview";

export default function JsonBeautifyPage() {
  const [resultText, setResultText] = useState<string | undefined>(undefined);

  const handleSuccess = (result: any) => {
    console.log("handleSuccess called with:", result);
    if (result.text) {
      setResultText(result.text);
    } else if (result.error) {
      setResultText(`Error: ${result.error}\n\nPlease check your JSON syntax. Keys must be in double quotes.`);
    } else {
      console.log("No text field in result!");
    }
  };

  return (
    <ToolLayout
      title="JSON Beautify"
      description="Format and prettify your minified JSON code."
      actionEndpoint="/api/text/json-beautify"
      accept={{}} // Không cần file
      multiple={false}
      submitButtonText="Beautify JSON"
      submitButtonIcon={Braces}
      onSuccess={handleSuccess}
    >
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
          </div>
        </CardContent>
      </Card>

      <WordPreview text={resultText} />
    </ToolLayout>
  );
}