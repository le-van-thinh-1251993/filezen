"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/components/language-context";

export default function QrCodeGeneratorPage() {
  const { t } = useLanguage();
  const [text, setText] = useState("");
  const [size, setSize] = useState("300");
  const [errorCorrection, setErrorCorrection] = useState("M");
  const [result, setResult] = useState<{
    qrCode: string;
    text: string;
  } | null>(null);

  const handleSuccess = (data: any) => {
    if (data.result) {
      const parsed = JSON.parse(data.result);
      setResult(parsed);
    }
  };

  const handleDownload = () => {
    if (!result) return;

    const link = document.createElement("a");
    link.href = result.qrCode;
    link.download = `qrcode-${Date.now()}.png`;
    link.click();
    toast.success("QR code downloaded!");
  };

  return (
    <div className="container mx-auto py-6 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">{t['tools.generator.qrCode.title'] || 'QR Code Generator'}</h1>

        <ToolLayout
          title=""
          description=""
          detailedDescription={t['tools.generator.qrCode.detailedDescription'] || ''}
          accept={{}}
          actionEndpoint="/api/generator/qr-code"
          submitButtonText={t['tools.generator.qrCode.submit'] || 'Generate QR Code'}
          onSuccess={handleSuccess}
        >
          <div className="space-y-4">
            <div>
              <Label htmlFor="text">{t['ui.label.textOrUrl'] || 'Text or URL'}</Label>
              <Textarea
                id="text"
                name="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={t['ui.placeholder.qrCodeInput'] || 'Enter URL, text, or data to encode in QR code...'}
                rows={3}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="size">{t['ui.label.size'] || 'Size (px)'}</Label>
                <Input
                  id="size"
                  name="size"
                  type="number"
                  value={size}
                  onChange={(e) => setSize(e.target.value)}
                  min="100"
                  max="1000"
                  step="50"
                />
              </div>

              <div>
                <Label htmlFor="errorCorrection">{t['ui.label.errorCorrection'] || 'Error Correction'}</Label>
                <Select
                  value={errorCorrection}
                  onValueChange={setErrorCorrection}
                  name="errorCorrection"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="L">Low (7%)</SelectItem>
                    <SelectItem value="M">Medium (15%)</SelectItem>
                    <SelectItem value="Q">Quartile (25%)</SelectItem>
                    <SelectItem value="H">High (30%)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </ToolLayout>

        {result && (
          <div className="mt-8">
            <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="pt-6">
                <div className="text-center space-y-4">
                  <h3 className="font-semibold text-purple-900 mb-4">
                    📱 Your QR Code
                  </h3>
                  <div className="flex justify-center">
                    <img
                      src={result.qrCode}
                      alt="Generated QR Code"
                      className="border-4 border-white shadow-lg rounded-lg"
                    />
                  </div>
                  <p className="text-sm text-gray-600 break-all px-4">
                    {result.text}
                  </p>
                  <Button onClick={handleDownload} className="mt-4">
                    <Download className="h-4 w-4 mr-2" />
                    Download QR Code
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
