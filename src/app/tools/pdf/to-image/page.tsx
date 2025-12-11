"use client";

import { ToolLayout } from "@/components/tool-layout";
import { FileImage, AlertTriangle } from "lucide-react";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useState } from "react";

export default function PdfToImagePage() {
  const [format, setFormat] = useState("png");
  const [quality, setQuality] = useState([90]);

  const additionalInputs = (
    <div className="space-y-4">
      <Alert variant="default" className="border-yellow-500 bg-yellow-50">
        <AlertTriangle className="h-4 w-4 text-yellow-600" />
        <AlertTitle className="text-yellow-900">Note: Limited PDF Rendering</AlertTitle>
        <AlertDescription className="text-yellow-800">
          This tool generates placeholder images for PDF pages. For full PDF rendering with actual content,
          Poppler or Ghostscript binaries are required on the server. You can download the PDF and convert
          it using desktop software for better results.
        </AlertDescription>
      </Alert>

      <div>
        <Label>Output Format</Label>
        <RadioGroup value={format} onValueChange={setFormat} className="flex gap-4 mt-2">
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="png" id="png" />
            <Label htmlFor="png" className="cursor-pointer">PNG (Lossless)</Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="jpg" id="jpg" />
            <Label htmlFor="jpg" className="cursor-pointer">JPG (Smaller size)</Label>
          </div>
        </RadioGroup>
      </div>

      {format === "jpg" && (
        <div>
          <Label>Quality: {quality[0]}%</Label>
          <Slider
            value={quality}
            onValueChange={setQuality}
            min={50}
            max={100}
            step={5}
            className="mt-2"
          />
        </div>
      )}

      <input type="hidden" name="format" value={format} />
      <input type="hidden" name="quality" value={quality[0]} />
    </div>
  );

  return (
    <ToolLayout
      title="PDF to Image"
      description="Convert each page of your PDF into separate images (PNG or JPG). Multiple pages will be downloaded as a ZIP file."
      accept={{
        "application/pdf": [".pdf"],
      }}
      actionEndpoint="/api/pdf/to-image"
      multiple={false}
      submitButtonText="Convert to Images"
    >
      {additionalInputs}
    </ToolLayout>
  );
}
