"use client";

import { splitPdf } from "@/lib/actions";
import { ToolLayout } from "@/components/tool-layout";
import { Scissors } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";

export default function SplitPdfPage() {
  return (
    <ToolLayout
      title="Split PDF"
      description="Extract specific pages from your PDF file instantly."
      action={splitPdf}
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText="Split PDF"
      submitButtonIcon={Scissors}
    >
      {/* --- PHẦN INPUT PHỤ (Được chèn vào children) --- */}
      <div className="space-y-2 bg-white p-4 rounded-lg border shadow-sm">
        <Label htmlFor="range" className="text-base font-semibold">Page Ranges</Label>
        <Input 
            id="range" 
            name="range" 
            placeholder="Example: 1-5, 8, 11-13" 
            className="h-12 text-lg"
            required 
        />
        <p className="text-xs text-muted-foreground">Enter page numbers and/or ranges separated by commas.</p>
      </div>
      {/* ----------------------------------------------- */}
    </ToolLayout>
  );
}