"use client";

import { ToolLayout } from "@/components/tool-layout";
import { Card, CardContent } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-context";

export default function CaseConverterPage() {
  const [results, setResults] = useState<{ [key: string]: string } | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const { t } = useLanguage();

  const caseLabels: { [key: string]: string } = {
    uppercase: "UPPERCASE",
    lowercase: "lowercase",
    titleCase: "Title Case",
    sentenceCase: "Sentence case",
    capitalizeWords: "Capitalize Each Word",
    alternatingCase: "aLtErNaTiNg CaSe",
    inverseCase: "iNVERSE cASE",
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-4">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">{t['tools.text.caseConverter.title'] || 'Case Converter'}</h1>
        </div>

        <Card>
          <CardContent className="pt-6">
            <ToolLayout
              title=""
              description=""
              detailedDescription={t['tools.text.caseConverter.detailedDescription'] || ''}
              accept={{}}
              actionEndpoint="/api/text/case-converter"
              submitButtonText={t['tools.text.caseConverter.submit'] || 'Convert'}
              onSuccess={(data) => {
                if (data.results) {
                  setResults(data.results);
                }
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="text">{t['ui.label.enterText'] || 'Enter your text'}</Label>
                <Textarea
                  id="text"
                  name="text"
                  placeholder={t['ui.placeholder.typeOrPaste'] || 'Type or paste your text here...'}
                  className="min-h-[120px] font-mono text-sm"
                />
              </div>
            </ToolLayout>
          </CardContent>
        </Card>

        {results && (
          <div className="space-y-3">
            {Object.entries(results).map(([key, value]) => (
              <Card key={key} className="hover:shadow-md transition-shadow">
                <CardContent className="pt-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm font-semibold text-muted-foreground">
                        {caseLabels[key]}
                      </Label>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleCopy(key, value)}
                        className="h-8"
                      >
                        {copiedKey === key ? (
                          <Check className="h-4 w-4 text-green-600" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <div className="p-3 bg-muted rounded-md">
                      <p className="font-mono text-sm break-words">{value}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
