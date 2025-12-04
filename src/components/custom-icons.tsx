import React from "react";

const BLUE = "#1D4ED8";

/* ======================================================
 * ICON BASE COMPONENTS (Để giảm lặp code)
 * ===================================================== */

interface IconProps {
  className?: string;
  children: React.ReactNode;
}

const CategoryIconBase = ({ className, bgColor, children }: IconProps & { bgColor: string }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className}>
    <rect width="24" height="24" rx="6" fill={bgColor} />
    {children}
  </svg>
);

const ToolIconBase = ({ className, children }: IconProps) => (
  <svg viewBox="0 0 24 24" fill="none" stroke={BLUE} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);

/* ======================================================
 * 1. CATEGORY ICONS (Icon Danh mục - Có màu nền)
 * ===================================================== */

export const PdfIcon = ({ className }: { className?: string }) => (
  <CategoryIconBase className={className} bgColor="#FF4433">
    <path
      d="M8 7H12C13.6569 7 15 8.34315 15 10C15 11.6569 13.6569 13 12 13H8V17"
      stroke="white"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </CategoryIconBase>
);
export const WordIcon = ({ className }: { className?: string }) => (
  <CategoryIconBase className={className} bgColor="#2B579A">
    <path d="M6 8L8.5 16L10.5 10L12.5 16L15 8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M17 8H19" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M17 12H19" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M17 16H18" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </CategoryIconBase>
);
export const ExcelIcon = ({ className }: { className?: string }) => (
  <CategoryIconBase className={className} bgColor="#217346">
    <path d="M8 8L14 16M14 8L8 16" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><path d="M17 8H18" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M17 12H18" stroke="white" strokeWidth="2" strokeLinecap="round"/><path d="M17 16H18" stroke="white" strokeWidth="2" strokeLinecap="round"/>
  </CategoryIconBase>
);
export const ImageIcon = ({ className }: { className?: string }) => (
  <CategoryIconBase className={className} bgColor="#A855F7">
    <circle cx="9" cy="9" r="2" stroke="white" strokeWidth="2"/><path d="M5 18L9 14L13 17L16 13L20 17" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </CategoryIconBase>
);
export const TextIcon = ({ className }: { className?: string }) => (
  <CategoryIconBase className={className} bgColor="#06b6d4">
    <path d="M7 8H17M7 12H17M7 16H13" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </CategoryIconBase>
);
export const GeneratorIcon = ({ className }: { className?: string }) => (
  <CategoryIconBase className={className} bgColor="#6366f1">
    <path d="M15.042 21.672L13.684 16.944M13.684 16.944L12.326 12.216M13.684 16.944L18.412 18.302M12.326 12.216L7.598 13.574M12.326 12.216L17.054 7.488M7.598 13.574L2.87 14.932M7.598 13.574L6.24 8.846M17.054 7.488L21.782 6.13M17.054 7.488L18.412 2.76M2.87 14.932L4.228 19.66M6.24 8.846L4.882 4.118" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </CategoryIconBase>
);

/* ======================================================
 * 2. TOOL ICONS (Nét mảnh màu xanh #1D4ED8)
 * ===================================================== */

// Merge: 2 file chồng lên nhau
export const MergeIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* File sau */}
    <rect x="5" y="3" width="12" height="16" rx="2" />

    {/* File trước (nhỏ hơn + lệch xuống/phải) */}
    <rect x="9" y="7" width="12" height="16" rx="2" />
  </ToolIconBase>
);


// Split: File bị cắt ngang
export const SplitIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    <path d="M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z" />
    <path d="M2 12h20" strokeDasharray="4 2" />
  </ToolIconBase>
);

// Compress: 4 mũi tên thu nhỏ vào tâm
export const CompressIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    <path d="M4 14h6v6" />
    <path d="M20 10h-6V4" />
    <path d="M14 10l7-7" />
    <path d="M3 21l7-7" />
  </ToolIconBase>
);

// Edit (Pencil + line)
export const EditIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Pencil */}
    <path d="M12.5 5.5l6 6M3 21l2.5-7.5L14 5l5 5-8.5 8.5L3 21z" />

    {/* Bottom line to make it feel “editing” */}
    <path d="M5 22h14" />
  </ToolIconBase>
);

// Resize: 4 mũi tên mở rộng ra góc
export const ResizeIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    <path d="M15 3h6v6" />
    <path d="M9 21H3v-6" />
    <path d="M21 3l-7 7" />
    <path d="M3 21l7-7" />
  </ToolIconBase>
);

// Convert: 2 file hoán đổi
export const ConvertIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
    <path d="M9 13l3-3 3 3" />
    <path d="M12 10v8" />
  </ToolIconBase>
);

// CsvIcon: File có chữ CSV
export const CsvIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
    <polyline points="14 2 14 8 20 8" />
    <path d="M8 13h1" /><path d="M12 13h1" /><path d="M16 13h1" />
    <path d="M8 17h1" /><path d="M12 17h1" /><path d="M16 17h1" />
  </ToolIconBase>
);

// LetterIcon: Hình lá thư
export const LetterIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    <rect width="16" height="20" x="4" y="2" rx="2" />
    <path d="M8 6h8" />
    <path d="M8 10h8" />
    <path d="M8 14h4" />
    <path d="M16 18l-4-2-2 2" />
  </ToolIconBase>
);
//base 64
export const Base64Icon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    <rect x="4" y="6" width="16" height="12" rx="2" />
    <text
      x="12"
      y="14"
      textAnchor="middle"
      fontSize="6"
      fill={BLUE}
      stroke="none"
      style={{ fontFamily: 'sans-serif', fontWeight: 600 }}
    >
      B64
    </text>
  </ToolIconBase>
);


// JSON Icon: Dấu ngoặc nhọn {}
export const JsonIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Ngoặc nhọn */}
    <path d="M7 4C5 6 5 18 7 20" />
    <path d="M17 4c2 2 2 16 0 18" />

    {/* 3 chấm nằm ngang */}
    <circle cx="10" cy="12" r="0.8" fill={BLUE} stroke="none" />
    <circle cx="12" cy="12" r="0.8" fill={BLUE} stroke="none" />
    <circle cx="14" cy="12" r="0.8" fill={BLUE} stroke="none" />
  </ToolIconBase>
);

// File with a "P" inside (for PDF Tools menu)
export const FilePIcon = ({ className }: { className?: string }) => (
  <CategoryIconBase className={className} bgColor="#ef4444">
    <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M10 12H12.5C13.8807 12 15 13.1193 15 14.5C15 15.8807 13.8807 17 12.5 17H10V12Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </CategoryIconBase>
);
