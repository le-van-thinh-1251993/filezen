"use client";
import { ToolLayout } from "@/components/tool-layout";
import { Minimize2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Card, CardContent } from "@/components/ui/card";
import { useState } from "react";
import ImagePreview from "@/features/image/components/ImagePreview";
import { useLanguage } from "@/components/language-context";

export default function CompressImagePage() {
  const { t } = useLanguage();
  const [quality, setQuality] = useState(80);

  return (
    <ToolLayout
      title={t['tools.image.compress.title'] || 'Compress Image'}
      description={t['tools.image.compress.description'] || 'Reduce image file size while maintaining good quality.'}
      detailedDescription={t['tools.image.compress.detailedDescription'] || ''}
      actionEndpoint="/api/image/compress"
      accept={{ "image/*": [".png", ".jpg", ".jpeg"] }}
      multiple={false}
      submitButtonText={t['tools.image.compress.submit'] || 'Compress Image'}
      submitButtonIcon={Minimize2}
    >
      <Card>
        <CardContent className="p-6 space-y-6">
          <ImagePreview src={undefined} />
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <Label className="text-base font-semibold">Quality</Label>
              <span className="px-3 py-1 text-sm font-bold text-primary bg-primary/10 rounded-full">
                {quality}
              </span>
            </div>
            <Slider
              defaultValue={[quality]}
              onValueChange={(value) => setQuality(value[0])}
              max={100}
              step={1}
            />
            <input type="hidden" name="quality" value={quality} />
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}