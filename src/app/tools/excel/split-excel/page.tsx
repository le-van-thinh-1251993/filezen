"use client";

import { ToolLayout } from "@/components/tool-layout";
import { Scissors } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";
import { useState } from "react";

export default function SplitExcelPage() {
  const [splitMode, setSplitMode] = useState("bySheet");
  const [rowsPerFile, setRowsPerFile] = useState("100");

  return (
    <ToolLayout
      title="Split Excel File"
      description="Split Excel files by sheets or by number of rows"
      actionEndpoint="/api/tools/excel/split-excel"
          accept={{
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
            "application/vnd.ms-excel": [".xls"],
          }}
          multiple={false}
          submitButtonText="Split Excel File"
          submitButtonIcon={Scissors}
        >
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-3">
                <Label className="text-base font-semibold">Split Mode</Label>
                <RadioGroup
                  value={splitMode}
                  onValueChange={setSplitMode}
                  name="splitMode"
                  className="flex flex-col gap-3"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="bySheet" id="bySheet" />
                    <Label htmlFor="bySheet" className="cursor-pointer font-normal">
                      By Sheet (one file per sheet)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="byRows" id="byRows" />
                    <Label htmlFor="byRows" className="cursor-pointer font-normal">
                      By Rows (split large sheets into smaller files)
                    </Label>
                  </div>
                </RadioGroup>
              </div>

              {splitMode === "byRows" && (
                <div className="space-y-2">
                  <Label htmlFor="rowsPerFile">Rows per file</Label>
                  <Input
                    id="rowsPerFile"
                    name="rowsPerFile"
                    type="number"
                    min="10"
                    max="10000"
                    value={rowsPerFile}
                    onChange={(e) => setRowsPerFile(e.target.value)}
                    placeholder="100"
                  />
                  <p className="text-sm text-muted-foreground">
                    Number of rows to include in each file (10-10000)
                  </p>
                </div>
              )}

              {/* Hidden inputs to pass mode and rowsPerFile values */}
              <input type="hidden" name="mode" value={splitMode} />
              {splitMode === "byRows" && (
                <input type="hidden" name="rowsPerFile" value={rowsPerFile} />
              )}
            </CardContent>
          </Card>
        </ToolLayout>
  );
}
