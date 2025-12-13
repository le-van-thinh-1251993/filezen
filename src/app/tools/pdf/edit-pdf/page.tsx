"use client";
import { ToolLayout } from "@/components/tool-layout";
import { Wand2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/components/language-context";

export default function EditPdfPage() {
  const { t } = useLanguage();

  return (
    <ToolLayout
      title={t['tools.pdf.edit.title'] || 'Edit PDF'}
      description={t['tools.pdf.edit.description'] || 'Rotate pages in your PDF document.'}
      detailedDescription={t['tools.pdf.edit.detailedDescription'] || ''}
      actionEndpoint="/api/pdf/edit"
      accept={{ "application/pdf": [".pdf"] }}
      multiple={false}
      submitButtonText={t['tools.pdf.edit.submit'] || 'Apply Changes'}
      submitButtonIcon={Wand2}
    >
      <Card>
        <CardContent className="p-6 space-y-6">
          <div className="space-y-3">
            <Label className="text-base font-semibold">Rotate All Pages</Label>
            <RadioGroup defaultValue="0" name="rotate" className="flex flex-wrap gap-x-6 gap-y-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="0" id="rotate-0" />
                <Label htmlFor="rotate-0" className="cursor-pointer">0° (No change)</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="90" id="rotate-90" />
                <Label htmlFor="rotate-90" className="cursor-pointer">90° Clockwise</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="180" id="rotate-180" />
                <Label htmlFor="rotate-180" className="cursor-pointer">180°</Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}