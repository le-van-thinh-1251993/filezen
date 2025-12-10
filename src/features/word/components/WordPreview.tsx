"use client";

import { Button } from "@/components/ui/button";
import { Copy, Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type Props = {
  text?: string;
};

export default function WordPreview({ text }: Props) {
  const [copied, setCopied] = useState(false);

  if (!text) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success("Text copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy text");
    }
  };

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-muted-foreground">Extracted Text</h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleCopy}
          className="gap-2"
        >
          {copied ? (
            <>
              <Check className="h-4 w-4" />
              Copied
            </>
          ) : (
            <>
              <Copy className="h-4 w-4" />
              Copy Text
            </>
          )}
        </Button>
      </div>
      <div className="relative w-full bg-gradient-to-br from-muted to-muted/50 border rounded-lg overflow-hidden shadow-sm">
        <div className="p-6 overflow-auto max-h-96">
          <pre className="whitespace-pre-wrap font-mono text-sm leading-relaxed">{text}</pre>
        </div>
      </div>
    </div>
  );
}
