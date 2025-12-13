"use client";
import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Braces } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import WordPreview from "@/features/word/components/WordPreview";
import { useLanguage } from "@/components/language-context";

export default function JsonBeautifyPage() {
  const { t } = useLanguage();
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
      title={t['tools.text.json.title'] || 'JSON Beautify'}
      description={t['tools.text.json.description'] || 'Format and prettify your minified JSON code.'}
      detailedDescription={t['tools.text.json.detailedDescription'] || ''}
      actionEndpoint="/api/text/json-beautify"
      accept={{}} // Không cần file
      multiple={false}
      submitButtonText={t['tools.text.json.submit'] || 'Beautify JSON'}
      submitButtonIcon={Braces}
      onSuccess={handleSuccess}
    >
      <Card>
        <CardContent className="p-6">
          <div className="space-y-2">
            <Label htmlFor="text" className="text-base font-semibold">{t['ui.label.rawJson'] || 'Raw JSON'}</Label>
            <Textarea 
              name="text" 
              placeholder={t['ui.placeholder.jsonExample'] || '{"key": "value", "array": [1,2,3]}'} 
              className="min-h-[150px] font-mono text-sm"
              required
            />
          </div>
        </CardContent>
      </Card>

      <WordPreview text={resultText} />
    </ToolLayout>
  );
}