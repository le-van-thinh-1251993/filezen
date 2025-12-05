"use client";

type Props = {
  src?: string;
  alt?: string;
  onImageLoad?: (dimensions: { width: number; height: number }) => void;
};

export default function ImagePreview({ src, alt = "preview", onImageLoad }: Props) {
  if (!src) return null;

  return (
    <div className="w-full flex justify-center">
      <img
        src={src}
        alt={alt}
        className="max-w-full max-h-96 rounded-md object-contain"
        onLoad={(e) => onImageLoad?.({ width: (e.currentTarget as HTMLImageElement).naturalWidth, height: (e.currentTarget as HTMLImageElement).naturalHeight })}
      />
    </div>
  );
}
