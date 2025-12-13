"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-context";

export default function UrlEncoderPage() {
  const { t } = useLanguage();
  const [text, setText] = useState("");
  const [results, setResults] = useState<{
    encoded: string;
    decoded: string;
  } | null>(null);
  const [copiedType, setCopiedType] = useState<"encoded" | "decoded" | null>(
    null
  );

  const handleSuccess = (data: any) => {
    if (data.result) {
      const parsed = JSON.parse(data.result);
      setResults(parsed);
    }
  };

  const handleCopy = async (text: string, type: "encoded" | "decoded") => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopiedType(null), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">{t['tools.text.urlEncoder.title'] || 'URL Encoder/Decoder'}</h1>

        <ToolLayout
          title=""
          description=""
          detailedDescription={t['tools.text.urlEncoder.detailedDescription'] || ''}
          accept={{}}
          actionEndpoint="/api/text/url-encoder"
          submitButtonText={t['tools.text.urlEncoder.submit'] || 'Convert'}
          onSuccess={handleSuccess}
        >
          <div className="space-y-4">
            <div>
              <Label htmlFor="text">{t['ui.label.enterUrlOrText'] || 'Enter URL or Text'}</Label>
              <Textarea
                id="text"
                name="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t['ui.placeholder.enterUrlOrText'] || 'Enter URL or text to encode/decode...'}
                rows={4}
                required
              />
            </div>
          </div>
        </ToolLayout>

        {results && (
          <div className="mt-8 space-y-4">
            <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-green-900 mb-2">
                      🔒 Encoded URL
                    </h3>
                    <p className="text-sm text-gray-700 break-all">
                      {results.encoded}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy(results.encoded, "encoded")}
                    className="shrink-0"
                  >
                    {copiedType === "encoded" ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            <Card className="border-blue-200 bg-gradient-to-br from-blue-50 to-sky-50">
              <CardContent className="pt-6">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-blue-900 mb-2">
                      🔓 Decoded URL
                    </h3>
                    <p className="text-sm text-gray-700 break-all">
                      {results.decoded}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleCopy(results.decoded, "decoded")}
                    className="shrink-0"
                  >
                    {copiedType === "decoded" ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
