"use client";

import { useRef, useEffect, useState } from "react";
import { Merge } from "lucide-react";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function MergeExcelPage() {
  const { t } = useLanguage();
  const processorRef = useRef<any>(null);
  const [mergeType, setMergeType] = useState<"sheets" | "rows">("sheets");

  useEffect(() => {
    import('@/lib/client-processing/processors/excel').then(({ ExcelMergeProcessor }) => {
      processorRef.current = new ExcelMergeProcessor();
    });
  }, []);

  if (!processorRef.current) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.excel.merge.title'] || 'Merge Excel'}
      description={t['tools.excel.merge.description'] || 'Combine multiple Excel files into one workbook.'}
      processor={processorRef.current}
      accept={{
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": [".xlsx"],
        "application/vnd.ms-excel": [".xls"]
      }}
      multiple={true}
      submitButtonText={t['tools.excel.merge.submit'] || 'Merge Files'}
      submitButtonIcon={Merge}
      downloadFilename="merged-excel"
      processOptions={{ mergeType }}
    >
      <div className="space-y-4 border-t pt-4">
        <Label className="text-base">Merge Method</Label>
        <RadioGroup value={mergeType} onValueChange={(v) => setMergeType(v as any)} className="space-y-3">
          <div className="flex items-start space-x-3 space-y-0">
            <RadioGroupItem value="sheets" id="m-sheets" className="mt-1" />
            <div className="grid gap-1.5 leading-none">
              <Label htmlFor="m-sheets" className="font-semibold cursor-pointer">Merge as Sheets</Label>
              <p className="text-sm text-muted-foreground">Each uploaded file becomes a new sheet in the result.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 space-y-0">
            <RadioGroupItem value="rows" id="m-rows" className="mt-1" />
            <div className="grid gap-1.5 leading-none">
              <Label htmlFor="m-rows" className="font-semibold cursor-pointer">Merge Rows (Append)</Label>
              <p className="text-sm text-muted-foreground">Combine data from the first sheet of every file into one long list (Header from first file).</p>
            </div>
          </div>
        </RadioGroup>
      </div>
    </ClientToolLayout>
  );
}
