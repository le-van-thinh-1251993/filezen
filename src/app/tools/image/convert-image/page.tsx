"use client";
import { ToolLayout } from "@/components/tool-layout";
import { Repeat } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Card, CardContent } from "@/components/ui/card";
import ImagePreview from "@/features/image/components/ImagePreview";
import { useLanguage } from "@/components/language-context";

export default function ConvertImagePage() {
  const { t } = useLanguage();
  return (
    <ToolLayout
      title={t['tools.image.convert.title'] || 'Convert Image'}
      description={t['tools.image.convert.description'] || 'Convert your images to JPG, PNG, or WEBP format.'}
      detailedDescription={t['tools.image.convert.detailedDescription'] || ''}
      actionEndpoint="/api/image/convert"
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
      multiple={false}
      submitButtonText={t['tools.image.convert.submit'] || 'Convert Image'}
      submitButtonIcon={Repeat}
    >
      <Card>
        <CardContent className="p-6 space-y-6">
          <ImagePreview src={undefined} />
          <div className="space-y-3">
            <Label className="text-base font-semibold">Convert to</Label>
            <RadioGroup defaultValue="jpg" name="format" className="flex flex-wrap gap-x-6 gap-y-3">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="jpg" id="jpg" />
                <Label htmlFor="jpg" className="cursor-pointer">JPG</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="png" id="png" />
                <Label htmlFor="png" className="cursor-pointer">PNG</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="webp" id="webp" />
                <Label htmlFor="webp" className="cursor-pointer">WEBP</Label>
              </div>
            </RadioGroup>
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}
