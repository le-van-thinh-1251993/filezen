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
        // Provide width and height for aspect ratio, preventing layout shift.
        // The final size is controlled by the className.
        width={1920}
        height={1080}
        className="max-w-full h-auto max-h-96 rounded-md object-contain"
        // The `onLoad` prop from Next/Image works perfectly with your existing logic.
        onLoad={(e) => onImageLoad?.({ width: e.naturalWidth, height: e.naturalHeight })}
        sizes="100vw"
        priority
      />
    </div>
  );
}
