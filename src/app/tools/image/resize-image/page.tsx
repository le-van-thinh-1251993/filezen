"use client";

import { useState, useEffect } from "react";
import { resizeImage } from "@/lib/actions";
import { ToolLayout } from "@/components/tool-layout";
import { Scaling, Lock, Unlock } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface ResizeImagePageProps {
  imageDimensions?: { width: number; height: number };
}

export default function ResizeImagePage({ imageDimensions }: ResizeImagePageProps) {
  const [width, setWidth] = useState<string>("");
  const [height, setHeight] = useState<string>("");
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [aspectRatio, setAspectRatio] = useState<number | null>(null);

  useEffect(() => {
    if (imageDimensions) {
      const { width: w, height: h } = imageDimensions;
      setWidth(w.toString());
      setHeight(h.toString());
      setAspectRatio(w / h);
    } else {
      // Reset khi không có file
      setWidth("");
      setHeight("");
      setAspectRatio(null);
    }
  }, [imageDimensions]);

  const handleWidthChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newWidth = e.target.value;
    setWidth(newWidth);
    if (isLocked && aspectRatio && newWidth) {
      const newHeight = Math.round(parseInt(newWidth) / aspectRatio);
      setHeight(newHeight.toString());
    }
  };

  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newHeight = e.target.value;
    setHeight(newHeight);
    if (isLocked && aspectRatio && newHeight) {
      const newWidth = Math.round(parseInt(newHeight) * aspectRatio);
      setWidth(newWidth.toString());
    }
  };

  return (
    <ToolLayout
      title="Resize Image"
      description="Resize an image by defining new dimensions in pixels."
      action={resizeImage}
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
      multiple={false}
      passImageDimensions={true} // Báo cho ToolLayout truyền prop imageDimensions
      submitButtonText="Resize Image"
      submitButtonIcon={Scaling}
    >
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            {/* Width Input */}
            <div className="flex-1 space-y-2">
              <Label htmlFor="width" className="text-base font-semibold">
                Width (px)
              </Label>
              <Input
                id="width"
                name="width"
                type="number"
                placeholder="1920"
                className="h-12 text-lg"
                required
                value={width}
                onChange={handleWidthChange}
              />
            </div>
            {/* Lock Button */}
            <div className="pt-8">
              <Button variant="ghost" size="icon" onClick={() => setIsLocked(!isLocked)} className="h-12 w-12" aria-label="Toggle aspect ratio lock">
                {isLocked ? <Lock className="h-6 w-6" /> : <Unlock className="h-6 w-6" />}
              </Button>
            </div>
            {/* Height Input */}
            <div className="flex-1 space-y-2">
              <Label htmlFor="height" className="text-base font-semibold">
                Height (px)
              </Label>
              <Input
                id="height"
                name="height"
                type="number"
                placeholder="1080"
                className="h-12 text-lg"
                required
                value={height}
                onChange={handleHeightChange}
              />
            </div>
          </div>
        </CardContent>
      </Card>
    </ToolLayout>
  );
}