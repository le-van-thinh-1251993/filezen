"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-context";

export default function PasswordGeneratorPage() {
  const { t } = useLanguage();
  const [length, setLength] = useState(16);
  const [useUppercase, setUseUppercase] = useState(true);
  const [useLowercase, setUseLowercase] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const handleSuccess = (data: any) => {
    if (data.result) {
      const parsed = JSON.parse(data.result);
      setPassword(parsed.password);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(password);
      setCopied(true);
      toast.success("Password copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">{t['tools.generator.password.title'] || 'Password Generator'}</h1>

        <ToolLayout
          title=""
          description=""
          detailedDescription={t['tools.generator.password.detailedDescription'] || ''}
          accept={{}}
          actionEndpoint="/api/generator/password"
          submitButtonText={t['tools.generator.password.submit'] || 'Generate Password'}
          onSuccess={handleSuccess}
        >
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label htmlFor="length">Password Length: {length}</Label>
                <span className="px-3 py-1 text-sm font-bold text-primary bg-primary/10 rounded-full">
                  {length}
                </span>
              </div>
              <Slider
                id="length"
                name="length"
                min={4}
                max={128}
                step={1}
                value={[length]}
                onValueChange={(value) => setLength(value[0])}
                className="mt-2"
              />
              <input type="hidden" name="length" value={length} />
            </div>

            <div className="space-y-3">
              <Label>Character Types</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="uppercase"
                    checked={useUppercase}
                    onCheckedChange={(checked) =>
                      setUseUppercase(checked as boolean)
                    }
                  />
                  <input
                    type="hidden"
                    name="useUppercase"
                    value={useUppercase.toString()}
                  />
                  <Label htmlFor="uppercase" className="font-normal">
                    Uppercase (A-Z)
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="lowercase"
                    checked={useLowercase}
                    onCheckedChange={(checked) =>
                      setUseLowercase(checked as boolean)
                    }
                  />
                  <input
                    type="hidden"
                    name="useLowercase"
                    value={useLowercase.toString()}
                  />
                  <Label htmlFor="lowercase" className="font-normal">
                    Lowercase (a-z)
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="numbers"
                    checked={useNumbers}
                    onCheckedChange={(checked) =>
                      setUseNumbers(checked as boolean)
                    }
                  />
                  <input
                    type="hidden"
                    name="useNumbers"
                    value={useNumbers.toString()}
                  />
                  <Label htmlFor="numbers" className="font-normal">
                    Numbers (0-9)
                  </Label>
                </div>

                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="symbols"
                    checked={useSymbols}
                    onCheckedChange={(checked) =>
                      setUseSymbols(checked as boolean)
                    }
                  />
                  <input
                    type="hidden"
                    name="useSymbols"
                    value={useSymbols.toString()}
                  />
                  <Label htmlFor="symbols" className="font-normal">
                    Symbols (!@#$%^&*)
                  </Label>
                </div>
              </div>
            </div>
          </div>
        </ToolLayout>

        {password && (
          <div className="mt-8">
            <Card className="border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <h3 className="font-semibold text-green-900 text-center">
                    🔐 Your Secure Password
                  </h3>
                  <div className="bg-white rounded-lg p-4 border-2 border-green-300">
                    <p className="text-2xl font-mono text-center break-all select-all">
                      {password}
                    </p>
                  </div>
                  <div className="flex justify-center gap-2">
                    <Button onClick={handleCopy} variant="outline">
                      {copied ? (
                        <>
                          <Check className="h-4 w-4 mr-2" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4 mr-2" />
                          Copy Password
                        </>
                      )}
                    </Button>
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
