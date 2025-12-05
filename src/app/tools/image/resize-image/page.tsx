"use client";

import { useState, useEffect } from "react";
import { ToolLayout } from "@/components/tool-layout";
import { Scaling } from "lucide-react";
import ImageControls from "@/features/image/components/ImageControls";
import ImagePreview from "@/features/image/components/ImagePreview";
import { Card, CardContent } from "@/components/ui/card";

// 1. Tạo component con để xử lý logic và hứng prop "imageDimensions"
// Việc này ngăn prop bị tràn xuống thẻ HTML (gây lỗi DOM)
interface ResizeEditorProps {
  imageDimensions?: { width: number; height: number };
}

function ResizeEditor({ imageDimensions }: ResizeEditorProps) {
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
      if (!isNaN(newHeight)) {
         setHeight(newHeight.toString());
      }
    }
  };

  const handleHeightChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newHeight = e.target.value;
    setHeight(newHeight);
    if (isLocked && aspectRatio && newHeight) {
      const newWidth = Math.round(parseInt(newHeight) * aspectRatio);
      if (!isNaN(newWidth)) {
        setWidth(newWidth.toString());
      }
    }
  };

  // Component này nhận imageDimensions nhưng KHÔNG truyền nó vào Card
  return (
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
        {/* Input ẩn để gửi dữ liệu lên server khi submit form */}
        <input type="hidden" name="width" value={width} />
        <input type="hidden" name="height" value={height} />
      </CardContent>
    </Card>
  );
}

// 2. Component chính chỉ đóng vai trò Layout
export default function ResizeImagePage() {
  return (
    <ToolLayout
      title="Resize Image"
      description="Resize an image by defining new dimensions in pixels."
      actionEndpoint="/api/image/resize"
      accept={{ "image/*": [".png", ".jpg", ".jpeg", ".webp"] }}
      multiple={false}
      passImageDimensions={true} // ToolLayout sẽ clone và truyền prop vào ResizeEditor
      submitButtonText="Resize Image"
      submitButtonIcon={Scaling}
    >
      {/* ResizeEditor sẽ nhận prop imageDimensions từ ToolLayout */}
      <ResizeEditor />
    </ToolLayout>
  );
}