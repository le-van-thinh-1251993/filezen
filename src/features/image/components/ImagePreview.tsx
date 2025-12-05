"use client";

import Image from "next/image";

type Props = {
  src?: string;
  alt?: string;
  onImageLoad?: (dimensions: { width: number; height: number }) => void;
};

export default function ImagePreview({ src, alt = "preview", onImageLoad }: Props) {
  if (!src) return null;

  return (
    <div className="w-full flex justify-center">
      <Image
        src={src}
        alt={alt}
        width={1920}
        height={1080}
        className="max-w-full h-auto max-h-96 rounded-md object-contain"
        onLoad={(e) => onImageLoad?.({
            width: (e.target as HTMLImageElement).naturalWidth,
            height: (e.target as HTMLImageElement).naturalHeight
        })}
        sizes="100vw" 
        priority 
      />
    </div>
  );
}