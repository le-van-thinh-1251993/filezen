"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-context";

export default function LoremIpsumGeneratorPage() {
  const { t } = useLanguage();
  const [type, setType] = useState("paragraphs");
  const [count, setCount] = useState(3);
  const [text, setText] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSuccess = (data: any) => {
    if (data.result) {
      setText(data.result);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Text copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">{t['tools.generator.loremIpsum.title'] || 'Lorem Ipsum Generator'}</h1>

        <ToolLayout
          title=""
          description=""
          detailedDescription={t['tools.generator.loremIpsum.detailedDescription'] || ''}
          accept={{}}
          actionEndpoint="/api/generator/lorem-ipsum"
          submitButtonText={t['tools.generator.loremIpsum.submit'] || 'Generate Text'}
          onSuccess={handleSuccess}
        >
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="type">{t['ui.label.type'] || 'Type'}</Label>
                <Select value={type} onValueChange={setType} name="type">
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="words">Words</SelectItem>
                    <SelectItem value="sentences">Sentences</SelectItem>
                    <SelectItem value="paragraphs">Paragraphs</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="count">{t['ui.label.count'] || 'Count'}</Label>
                <Input
                  id="count"
                  name="count"
                  type="number"
                  value={count}
                  onChange={(e) => setCount(parseInt(e.target.value) || 1)}
                  min="1"
                  max="100"
                />
              </div>
            </div>
          </div>
        </ToolLayout>

        {text && (
          <div className="mt-8">
            <Card className="border-orange-200 bg-gradient-to-br from-orange-50 to-yellow-50">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-orange-900">
                      📝 Generated Text
                    </h3>
                    <Button onClick={handleCopy} variant="outline" size="sm">
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 mr-2" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="bg-white rounded-lg p-4 border border-orange-200 max-h-[600px] overflow-auto">
                    <p className="text-gray-700 whitespace-pre-wrap">
                      {text}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
