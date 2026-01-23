"use client";

import { useState, useRef, useEffect } from "react";
import { Wand2 } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { ClientToolLayout } from "@/components/client-tool-layout";
import { useLanguage } from "@/components/language-context";
import { Slider } from "@/components/ui/slider";

export default function EditImagePage() {
  const { t } = useLanguage();
  const [rotate, setRotate] = useState("0");
  const [flip, setFlip] = useState("none");
  const [brightness, setBrightness] = useState(0);
  const [contrast, setContrast] = useState(0);
  const processorRef = useRef<any>(null);

  useEffect(() => {
    // Dynamic import the processor
    import('@/lib/client-processing/processors/image').then(({ ImageEditProcessor }) => {
      processorRef.current = new ImageEditProcessor();
    });
  }, []);

  const getOperations = () => {
    const ops: any[] = [];
    if (rotate !== "0") ops.push({ type: 'rotate', angle: parseInt(rotate) });
    if (flip !== "none") ops.push({ type: 'flip', direction: flip });
    if (brightness !== 0) ops.push({ type: 'brightness', value: brightness });
    if (contrast !== 0) ops.push({ type: 'contrast', value: contrast });
    return ops;
  };

  if (!processorRef.current) return <div className="p-10 text-center">Loading processor...</div>;

  return (
    <ClientToolLayout
      title={t['tools.image.edit.title'] || 'Edit Image'}
      description={t['tools.image.edit.description'] || 'Rotate, flip, and apply filters to your images.'}
      processor={processorRef.current}
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
      multiple={false}
      submitButtonText={t['tools.image.edit.submit'] || 'Apply Changes'}
      submitButtonIcon={Wand2}
      processOptions={{ operations: getOperations() }}
      downloadFilename="edited-image"
    >
      <div className="space-y-6 border-t pt-6">
        {/* Rotate Options */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Rotate</Label>
          <RadioGroup value={rotate} onValueChange={setRotate} className="flex flex-wrap gap-x-6 gap-y-3">
            {['0', '90', '180', '270'].map(deg => (
              <div key={deg} className="flex items-center space-x-2">
                <RadioGroupItem value={deg} id={`rotate-${deg}`} />
                <Label htmlFor={`rotate-${deg}`} className="cursor-pointer">{deg}°</Label>
              </div>
            ))}
          </RadioGroup>
        </div>

        {/* Flip Options */}
        <div className="space-y-3">
          <Label className="text-base font-semibold">Flip</Label>
          <RadioGroup value={flip} onValueChange={setFlip} className="flex flex-wrap gap-x-6 gap-y-3">
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="none" id="flip-none" />
              <Label htmlFor="flip-none" className="cursor-pointer">None</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="horizontal" id="flip-horizontal" />
              <Label htmlFor="flip-horizontal" className="cursor-pointer">Horizontal</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="vertical" id="flip-vertical" />
              <Label htmlFor="flip-vertical" className="cursor-pointer">Vertical</Label>
            </div>
          </RadioGroup>
        </div>

        {/* Filters */}
        <div className="space-y-4">
          <Label className="text-base font-semibold">Filters</Label>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Brightness ({brightness})</Label>
            </div>
            <Slider
              min={-100} max={100} step={1}
              value={[brightness]}
              onValueChange={(vals) => setBrightness(vals[0])}
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between">
              <Label>Contrast ({contrast})</Label>
            </div>
            <Slider
              min={-100} max={100} step={1}
              value={[contrast]}
              onValueChange={(vals) => setContrast(vals[0])}
            />
          </div>
        </div>
      </div>
    </ClientToolLayout>
  );
}
