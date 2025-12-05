"use client";

import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Scaling } from "lucide-react";
import ImageControls from "@/features/image/components/ImageControls";
import ImagePreview from "@/features/image/components/ImagePreview";
import { Card, CardContent } from "@/components/ui/card";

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
      actionEndpoint="/api/image/resize"
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
      multiple={false}
      passImageDimensions={true} // Báo cho ToolLayout truyền prop imageDimensions
      submitButtonText="Resize Image"
      submitButtonIcon={Scaling}
    >
        <Card>
          <CardContent className="p-6 space-y-4">
            <ImagePreview src={undefined} />
            <ImageControls
              width={width}
              height={height}
              isLocked={isLocked}
              onWidthChange={handleWidthChange}
              onHeightChange={handleHeightChange}
              onToggleLock={() => setIsLocked(!isLocked)}
            />
          </CardContent>
        </Card>
    </ToolLayout>
  );
}