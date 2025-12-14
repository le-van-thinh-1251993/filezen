"use client";

import { Card, CardContent } from "@/components/ui/card";
import { FileUploader, FileWithId } from "@/components/ui/file-uploader";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { useState } from "react";
import { PdfToImageConverter } from "@/features/pdf/components/PdfToImageConverter";

export default function PdfToImagePage() {
  const [format, setFormat] = useState("png");
  const [quality, setQuality] = useState([90]);
  const [files, setFiles] = useState<FileWithId[]>([]);

  const selectedFile = files.length > 0 ? files[0].file : null;

  return (
    <div className="container mx-auto px-4 py-6 max-w-3xl">
      <div className="text-center mb-6 space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          PDF to Image
        </h1>
        <p className="text-muted-foreground">
          Convert each page of your PDF into separate high-quality images (PNG, JPG, or WebP). Multiple pages will be downloaded as a ZIP file.
        </p>
      </div>

      <Card className="border shadow-lg overflow-hidden">
        <CardContent className="p-6">
          <div className="space-y-6">
            <div className="bg-muted/30 p-2 rounded-xl border border-dashed border-border hover:bg-muted/50 transition-colors">
              <FileUploader
                name="file"
                files={files}
                setFiles={setFiles}
                selectedFiles={new Set()}
                setSelectedFiles={() => {}}
                multiple={false}
                accept={{
                  "application/pdf": [".pdf"],
                }}
              />
            </div>

            {selectedFile && (
              <>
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
                    <div className="flex items-center space-x-2">
                      <RadioGroupItem value="webp" id="webp" />
                      <Label htmlFor="webp" className="cursor-pointer">WebP (Modern)</Label>
                    </div>
                  </RadioGroup>
                </div>

                {(format === "jpg" || format === "webp") && (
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

                <PdfToImageConverter
                  file={selectedFile}
                  format={format}
                  quality={quality[0]}
                />
              </>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
