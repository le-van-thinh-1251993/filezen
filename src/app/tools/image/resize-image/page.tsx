'use client';

import { ToolLayout } from "@/components/tool-layout";
import { Maximize2 } from "lucide-react";  // ✅ Icon đúng cho resize
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useLanguage } from "@/components/language-context";

export default function ResizeImagePage() {
  const { t } = useLanguage();
  return (
    <ToolLayout
      title={t['tools.image.resize.title'] || 'Resize Image'}
      description={t['tools.image.resize.description'] || 'Resize your images to any dimension while maintaining quality.'}
      detailedDescription={t['tools.image.resize.detailedDescription'] || ''}
      actionEndpoint="/api/image/resize"
      accept={{
        "image/jpeg": [".jpg", ".jpeg"],
        "image/png": [".png"],
        "image/webp": [".webp"],
        "image/gif": [".gif"],
      }}
      multiple={false}
      submitButtonText={t['tools.image.resize.submit'] || 'Resize Now'}
      submitButtonIcon={Maximize2}  // ✅ Dùng Maximize2
    >
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="width">{t['ui.label.width'] || 'Width (pixels)'}</Label>
              <Input
                id="width"
                name="width"
                type="number"
                placeholder={t['ui.placeholder.widthExample'] || 'e.g., 800'}
                defaultValue={800}
                min={1}
                className="mt-1"
                required
              />
            </div>
            
            <div>
              <Label htmlFor="height">{t['ui.label.height'] || 'Height (pixels)'}</Label>
              <Input
                id="height"
                name="height"
                type="number"
                placeholder={t['ui.placeholder.heightExample'] || 'e.g., 600'}
                defaultValue={600}
                min={1}
                className="mt-1"
                required
              />
            </div>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Label htmlFor="aspect-ratio">Maintain aspect ratio</Label>
              <Switch id="aspect-ratio" defaultChecked />
            </div>
            
            <div className="flex items-center justify-between">
              <Label htmlFor="quality">High quality</Label>
              <Switch id="quality" defaultChecked />
            </div>
            
            <div className="pt-4">
              <Label>Output format</Label>
              <div className="flex gap-4 mt-2">
                <Label className="flex items-center gap-2">
                  <input type="radio" name="format" value="jpg" defaultChecked />
                  JPG
                </Label>
                <Label className="flex items-center gap-2">
                  <input type="radio" name="format" value="png" />
                  PNG
                </Label>
                <Label className="flex items-center gap-2">
                  <input type="radio" name="format" value="webp" />
                  WebP
                </Label>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
          <p className="text-sm text-blue-700 dark:text-blue-300">
            <strong>Tip:</strong> For best results, maintain aspect ratio to avoid distortion.
            Maximum file size: 10MB per image.
          </p>
        </div>
      </div>
    </ToolLayout>
  );
}
