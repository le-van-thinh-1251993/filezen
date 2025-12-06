"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";

export default function PdfSplitControls() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-2">
          <Label htmlFor="range" className="text-base font-semibold">
            Page Ranges
          </Label>
          <Input
            id="range"
            name="range"
            placeholder="Example: 1-5, 8, 11-13"
            className="h-12 text-lg"
            required
          />
          <p className="text-xs text-muted-foreground pt-1">Enter page numbers and/or ranges separated by commas.</p>
        </div>
      </CardContent>
    </Card>
  );
}