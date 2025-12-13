"use client";
import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { ArrowRightLeft } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import WordPreview from "@/features/word/components/WordPreview";
import { useLanguage } from "@/components/language-context";

export default function Base64Page() {
  const { t } = useLanguage();
  const [resultText, setResultText] = useState<string | undefined>(undefined);

  const handleSuccess = (result: any) => {
    console.log("handleSuccess called with:", result);
    if (result.text) {
      setResultText(result.text);
    } else if (result.error) {
      setResultText(`Error: ${result.error}\n\nPlease check your input format.`);
    } else {
      console.log("No text field in result!");
    }
  };

  return (
    <ToolLayout
      title={t['tools.text.base64.title'] || 'Base64 Encode/Decode'}
      description={t['tools.text.base64.description'] || 'Encode text to Base64 or decode Base64 strings back to text.'}
      detailedDescription={t['tools.text.base64.detailedDescription'] || ''}
      actionEndpoint="/api/text/base64"
      accept={{}} // Không cần upload file
      multiple={false}
      submitButtonText={t['tools.text.base64.submit'] || 'Process Text'}
      submitButtonIcon={ArrowRightLeft}
      onSuccess={handleSuccess}
    >
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-3">
            <Label className="text-base font-semibold">{t['ui.label.mode'] || 'Mode'}</Label>
            <RadioGroup defaultValue="encode" name="action" className="flex gap-6">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="encode" id="encode" />
                <Label htmlFor="encode" className="cursor-pointer">{t['ui.option.encode'] || 'Encode (Text → Base64)'}</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="decode" id="decode" />
                <Label htmlFor="decode" className="cursor-pointer">{t['ui.option.decode'] || 'Decode (Base64 → Text)'}</Label>
              </div>
            </RadioGroup>
          </div>

          <div className="space-y-2">
            <Label htmlFor="text" className="text-base font-semibold">{t['ui.label.inputContent'] || 'Input Content'}</Label>
            <Textarea 
              name="text" 
              placeholder={t['ui.placeholder.pasteText'] || 'Paste your text here...'} 
              className="min-h-[120px] font-mono text-sm"
              required
            />
          </div>
        </CardContent>
      </Card>

      <WordPreview text={resultText} />
    </ToolLayout>
  );
}