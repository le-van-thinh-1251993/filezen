"use client";

import { beautifyJson } from "@/lib/actions";
import { ToolLayout } from "@/components/tool-layout";
import { FileJson, Braces } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

export default function JsonBeautifyPage() {
  return (
    <ToolLayout
      title="JSON Beautify"
      description="Format and prettify your minified JSON code."
      action={beautifyJson}
      accept={{}} // Không cần file
      multiple={false}
      submitButtonText="Beautify JSON"
      submitButtonIcon={Braces}
    >
      <div className="space-y-4 bg-white p-6 rounded-xl border shadow-sm">
        <div className="space-y-2">
          <Label htmlFor="text" className="text-base font-semibold">Raw JSON</Label>
          <Textarea 
            name="text" 
            placeholder='{"key": "value", "array": [1,2,3]}' 
            className="min-h-[200px] font-mono text-sm bg-slate-50"
            required
          />
        </div>
      </div>
    </ToolLayout>
  );
}