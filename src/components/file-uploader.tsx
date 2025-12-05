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
        // Cung cấp width/height để Next.js giữ đúng tỷ lệ, tránh layout shift.
        // Các giá trị này là tỷ lệ khung hình, không phải kích thước hiển thị cố định.
        // Chúng tôi chọn giá trị lớn để đảm bảo chất lượng.
        width={1920}
        height={1080}
        // ClassName này sẽ điều chỉnh kích thước hiển thị thực tế
        className="max-w-full h-auto max-h-96 rounded-md object-contain"
        // `onLoad` của Next/Image có signature phù hợp với code của bạn
        onLoad={(e) => onImageLoad?.({ width: e.naturalWidth, height: e.naturalHeight })}
        sizes="100vw" // Cho Next.js biết ảnh có thể chiếm tới 100% chiều rộng viewport
        priority // Thêm 'priority' nếu đây là ảnh quan trọng (LCP)
      />
    </div>
  );
}
