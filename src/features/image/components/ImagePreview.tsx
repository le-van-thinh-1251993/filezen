"use client";

import { useState } from "react";
import Image from "next/image";

type Props = {
  src?: string;
  alt?: string;
  onImageLoad?: (dimensions: { width: number; height: number }) => void;
};

export default function ImagePreview({ src, alt = "preview", onImageLoad }: Props) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (!src) return null;

  if (hasError) {
    return (
      <div className="w-full flex justify-center items-center p-8 border border-dashed border-muted-foreground/25 rounded-md bg-muted/20">
        <div className="text-center space-y-2">
          <p className="text-sm text-muted-foreground">Failed to load image preview</p>
          <p className="text-xs text-muted-foreground">{alt}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full flex justify-center relative">
      {isLoading && (
        <div className="absolute inset-0 flex items-center justify-center bg-muted/20 rounded-md">
          <div className="text-sm text-muted-foreground">Loading preview...</div>
        </div>
      )}
      <Image
        src={src}
        alt={alt}
        width={1920}
        height={1080}
        className="max-w-full h-auto max-h-96 rounded-md object-contain"
        onLoad={(e) => {
          setIsLoading(false);
          onImageLoad?.({
            width: (e.target as HTMLImageElement).naturalWidth,
            height: (e.target as HTMLImageElement).naturalHeight
          });
        }}
        onError={() => {
          setIsLoading(false);
          setHasError(true);
          console.error("Failed to load image:", src);
        }}
        sizes="100vw" 
        priority 
      />
    </div>
  );
}