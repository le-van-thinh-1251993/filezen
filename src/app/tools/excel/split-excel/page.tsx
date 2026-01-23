"use client";

import { useRef, useEffect, useState } from "react";
import { Split } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Input } from "@/components/ui/input";

export default function SplitExcelPage() {
  const { t } = useLanguage();
  const processorRef = useRef<any>(null);
  const [splitType, setSplitType] = useState<"sheets" | "rows">("sheets");
  const [rowsPerFile, setRowsPerFile] = useState(1000);

  useEffect(() => {
    import('@/lib/client-processing/processors/excel').then(({ ExcelSplitProcessor }) => {
      processorRef.current = new ExcelSplitProcessor();
    });
  }, []);

  if (!processorRef.current) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.excel.split.title'] || 'Split Excel'}
      description={t['tools.excel.split.description'] || 'Split Excel files by sheets or row count.'}
      processor={processorRef.current}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={false}
      submitButtonText={t['tools.excel.split.submit'] || 'Split File'}
      submitButtonIcon={Split}
      downloadFilename="split-result"
      processOptions={{ splitType, rowsPerFile }}
    >
      <div className="space-y-4 border-t pt-4">
        <Label className="text-base">Split Method</Label>
        <RadioGroup value={splitType} onValueChange={(v) => setSplitType(v as any)} className="space-y-3">
          <div className="flex items-start space-x-3 space-y-0">
            <RadioGroupItem value="sheets" id="s-sheets" className="mt-1" />
            <div className="grid gap-1.5 leading-none">
              <Label htmlFor="s-sheets" className="font-semibold cursor-pointer">Split by Sheets</Label>
              <p className="text-sm text-muted-foreground">Save every sheet as a separate Excel file.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 space-y-0">
            <RadioGroupItem value="rows" id="s-rows" className="mt-1" />
            <div className="grid gap-1.5 leading-none">
              <Label htmlFor="s-rows" className="font-semibold cursor-pointer">Split by Rows</Label>
              <p className="text-sm text-muted-foreground">Break data into multiple files with specific row count.</p>
            </div>
          </div>
        </RadioGroup>

        {splitType === 'rows' && (
          <div className="pl-7 max-w-xs">
            <Label>Rows per file</Label>
            <Input
              type="number"
              min={1}
              value={rowsPerFile}
              onChange={e => setRowsPerFile(parseInt(e.target.value) || 1000)}
              className="mt-1"
            />
          </div>
        )}
      </div>
    </ClientToolLayout>
  );
}
