"use client";

import { useState } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Copy } from "lucide-react";
import { toast } from "sonner";

export default function UrlEncoderPage() {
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
    <div className="container mx-auto py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">URL Encoder/Decoder</h1>
        <p className="text-muted-foreground mb-6">
          Encode special characters in URLs for safe transmission, or decode encoded URLs back to readable text
        </p>

        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h3 className="font-semibold text-blue-900 mb-2">💡 Chức năng:</h3>
          <ul className="text-sm text-blue-800 space-y-1">
            <li>• <strong>Encode (Mã hóa):</strong> Chuyển ký tự đặc biệt thành %XX để dùng trong URL</li>
            <li>• <strong>Decode (Giải mã):</strong> Chuyển %XX về ký tự gốc để đọc được</li>
            <li>• <strong>Ví dụ:</strong> &quot;Xin chào&quot; → &quot;Xin%20ch%C3%A0o&quot; (encode) và ngược lại (decode)</li>
          </ul>
        </div>

        <ToolLayout
          title=""
          description=""
          accept={{}}
          actionEndpoint="/api/text/url-encoder"
          submitButtonText="Convert"
          onSuccess={handleSuccess}
        >
          <div className="space-y-4">
            <div>
              <Label htmlFor="text">Enter URL or Text</Label>
              <Textarea
                id="text"
                name="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter URL or text to encode/decode..."
                rows={6}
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
