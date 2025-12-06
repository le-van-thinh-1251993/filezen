"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function PdfCompressControls() {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="space-y-2">
          <Label htmlFor="level" className="text-base font-semibold">
            Compression Level
          </Label>
          <Select name="level" defaultValue="recommended">
            <SelectTrigger id="level" className="h-12 text-lg">
              <SelectValue placeholder="Select compression level" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">Recommended Compression</SelectItem>
              <SelectItem value="high" disabled>High Compression (Coming soon)</SelectItem>
              <SelectItem value="low" disabled>Less Compression (Coming soon)</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground pt-1">
            Higher compression reduces file size but may lower quality.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}