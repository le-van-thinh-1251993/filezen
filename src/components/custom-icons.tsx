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
  <img src="/icons/Generator_Tools.svg" className={className} alt="Generator" />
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
  <img src="/icons/PDF_split.svg" className={className} alt="Split PDF" />
);

// Compress: 4 mũi tên thu nhỏ vào tâm
export const CompressIcon = ({ className }: { className?: string }) => (
  <img src="/icons/PDF_compress+image.svg" className={className} alt="Compress PDF" />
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
  <img src="/icons/IMAGE_convert.svg" className={className} alt="Convert" />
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
  <img src="/icons/PDF_Tools.svg" className={className} alt="PDF Tools" />
);

// Link Icon: Chain link
export const LinkIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </ToolIconBase>
);

// PDF to Image: PDF file với mũi tên chuyển thành hình ảnh
export const PdfToImageIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* PDF file */}
    <rect x="4" y="4" width="8" height="10" rx="1" />
    <path d="M6 7h4M6 10h3" />
    {/* Arrow */}
    <path d="M13 9l3-3 3 3" />
    <path d="M16 6v8" />
    {/* Image frame */}
    <rect x="19" y="4" width="5" height="5" rx="0.5" />
    <circle cx="20.5" cy="5.5" r="0.5" fill={BLUE} stroke="none" />
    <path d="M19 7.5l1.5-1.5 2 2 1.5-1.5" />
  </ToolIconBase>
);

// Image to PDF: Hình ảnh với mũi tên chuyển thành PDF
export const ImageToPdfIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Image frame */}
    <rect x="4" y="4" width="5" height="5" rx="0.5" />
    <circle cx="5.5" cy="5.5" r="0.5" fill={BLUE} stroke="none" />
    <path d="M4 7.5l1.5-1.5 2 2 1.5-1.5" />
    {/* Arrow */}
    <path d="M11 9l3-3 3 3" />
    <path d="M14 6v8" />
    {/* PDF file */}
    <rect x="19" y="4" width="8" height="10" rx="1" />
    <path d="M21 7h4M21 10h3" />
  </ToolIconBase>
);

// Convert Image: 3 hình ảnh với mũi tên xoay vòng
export const ConvertImageIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Image 1 */}
    <rect x="3" y="6" width="4" height="4" rx="0.5" />
    <circle cx="4" cy="7" r="0.3" fill={BLUE} stroke="none" />
    {/* Arrow 1 */}
    <path d="M8.5 8l2-1.5 2 1.5" />
    {/* Image 2 */}
    <rect x="13" y="4" width="4" height="4" rx="0.5" />
    <circle cx="14" cy="5" r="0.3" fill={BLUE} stroke="none" />
    {/* Arrow 2 */}
    <path d="M18.5 6l-2-1.5-2 1.5" />
    {/* Image 3 */}
    <rect x="13" y="12" width="4" height="4" rx="0.5" />
    <circle cx="14" cy="13" r="0.3" fill={BLUE} stroke="none" />
    {/* Arrow 3 */}
    <path d="M8.5 14l-2-1.5-2 1.5" />
  </ToolIconBase>
);

// Beautiful Screenshot: Màn hình với hiệu ứng đẹp (sparkles/shine)
export const BeautifyScreenshotIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Screen frame */}
    <rect x="5" y="4" width="14" height="10" rx="1" />
    <rect x="6" y="5" width="12" height="8" rx="0.5" />
    {/* Sparkle effects */}
    <path d="M10 7l0.5 1 1 0.5-1 0.5-0.5 1-0.5-1-1-0.5 1-0.5z" fill={BLUE} stroke="none" />
    <path d="M16 9l0.3 0.6 0.6 0.3-0.6 0.3-0.3 0.6-0.3-0.6-0.6-0.3 0.6-0.3z" fill={BLUE} stroke="none" />
    <path d="M13 12l0.4 0.8 0.8 0.4-0.8 0.4-0.4 0.8-0.4-0.8-0.8-0.4 0.8-0.4z" fill={BLUE} stroke="none" />
  </ToolIconBase>
);

// Word to Text: Word file với mũi tên chuyển thành text lines
export const WordToTextIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Word file */}
    <rect x="4" y="4" width="7" height="9" rx="1" />
    <path d="M5.5 7h4M5.5 9.5h3M5.5 12h2" />
    {/* Arrow */}
    <path d="M12.5 8.5l2.5-2.5 2.5 2.5" />
    <path d="M15 6v6" />
    {/* Text lines */}
    <path d="M19 6h4M19 8.5h3.5M19 11h3" />
  </ToolIconBase>
);

// Excel to HTML: Excel grid với mũi tên chuyển thành HTML tag
export const ExcelToHtmlIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Excel grid */}
    <rect x="4" y="4" width="8" height="8" rx="0.5" />
    <path d="M8 4v8M4 8h8" />
    {/* Arrow */}
    <path d="M13.5 8l2.5-2.5 2.5 2.5" />
    <path d="M16 5.5v5" />
    {/* HTML tag */}
    <path d="M20 5l1.5 1.5L20 8" />
    <path d="M20 5h2M20 8h2" />
  </ToolIconBase>
);

// Word Counter: Document với số đếm
export const WordCounterIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Document */}
    <rect x="5" y="3" width="10" height="14" rx="1" />
    <path d="M7 7h6M7 10h5M7 13h4" />
    {/* Counter badge */}
    <circle cx="17" cy="6" r="3.5" fill="none" />
    <text
      x="17"
      y="8.5"
      textAnchor="middle"
      fontSize="5"
      fill={BLUE}
      stroke="none"
      style={{ fontFamily: 'sans-serif', fontWeight: 600 }}
    >
      123
    </text>
  </ToolIconBase>
);

// QR Generator: QR code pattern
export const QrGeneratorIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* QR code pattern */}
    <rect x="5" y="5" width="3" height="3" fill={BLUE} stroke="none" />
    <rect x="10" y="5" width="1" height="1" fill={BLUE} stroke="none" />
    <rect x="13" y="5" width="2" height="2" fill={BLUE} stroke="none" />
    <rect x="17" y="5" width="1" height="1" fill={BLUE} stroke="none" />
    <rect x="5" y="10" width="1" height="1" fill={BLUE} stroke="none" />
    <rect x="8" y="10" width="2" height="2" fill={BLUE} stroke="none" />
    <rect x="12" y="10" width="1" height="1" fill={BLUE} stroke="none" />
    <rect x="15" y="10" width="3" height="3" fill={BLUE} stroke="none" />
    <rect x="5" y="15" width="2" height="2" fill={BLUE} stroke="none" />
    <rect x="9" y="15" width="1" height="1" fill={BLUE} stroke="none" />
    <rect x="12" y="15" width="2" height="2" fill={BLUE} stroke="none" />
    <rect x="16" y="15" width="1" height="1" fill={BLUE} stroke="none" />
    <rect x="19" y="15" width="2" height="2" fill={BLUE} stroke="none" />
    {/* Outer frame */}
    <rect x="4" y="4" width="16" height="16" rx="1" />
  </ToolIconBase>
);

// Password Generator: Lock với key và stars
export const PasswordGeneratorIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Lock body */}
    <rect x="9" y="11" width="6" height="7" rx="1" />
    {/* Lock shackle */}
    <path d="M12 11V8a2 2 0 0 1 2-2h0a2 2 0 0 1 2 2v3" />
    {/* Key */}
    <circle cx="17" cy="14.5" r="1.5" />
    <rect x="18.5" y="13.5" width="2" height="2" rx="0.3" />
    <path d="M20.5 14.5h1" />
    {/* Stars (password strength) */}
    <path d="M6 8l0.5 1 1 0.5-1 0.5-0.5 1-0.5-1-1-0.5 1-0.5z" fill={BLUE} stroke="none" />
    <path d="M6 18l0.5 1 1 0.5-1 0.5-0.5 1-0.5-1-1-0.5 1-0.5z" fill={BLUE} stroke="none" />
  </ToolIconBase>
);

// PDF to Word: PDF file với mũi tên chuyển thành Word file + text "WORD"
export const PdfToWordIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* PDF file */}
    <rect x="4" y="4" width="7" height="10" rx="1" />
    <path d="M5.5 7h3M5.5 9.5h2.5" />
    {/* Arrow */}
    <path d="M12.5 9l2.5-2.5 2.5 2.5" />
    <path d="M15 6.5v5" />
    {/* Word file */}
    <rect x="19" y="4" width="7" height="10" rx="1" />
    <path d="M20.5 7h3M20.5 9.5h2.5" />
    {/* Text label "WORD" */}
    <text
      x="22.5"
      y="16.5"
      textAnchor="middle"
      fontSize="4.5"
      fill={BLUE}
      stroke="none"
      style={{ fontFamily: 'sans-serif', fontWeight: 600 }}
    >
      WORD
    </text>
  </ToolIconBase>
);

// Word to HTML: Word file với mũi tên chuyển thành HTML tag + text "HTML"
export const WordToHtmlIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Word file */}
    <rect x="4" y="4" width="7" height="9" rx="1" />
    <path d="M5.5 7h3M5.5 9.5h2.5M5.5 12h2" />
    {/* Arrow */}
    <path d="M12.5 8.5l2.5-2.5 2.5 2.5" />
    <path d="M15 6v5" />
    {/* HTML tag */}
    <path d="M19 5l1.5 1.5L19 8" />
    <path d="M19 5h2M19 8h2" />
    {/* Text label "HTML" */}
    <text
      x="20"
      y="15.5"
      textAnchor="middle"
      fontSize="4.5"
      fill={BLUE}
      stroke="none"
      style={{ fontFamily: 'sans-serif', fontWeight: 600 }}
    >
      HTML
    </text>
  </ToolIconBase>
);

// Excel to PDF: Excel grid với mũi tên chuyển thành PDF file + text "PDF"
export const ExcelToPdfIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Excel grid */}
    <rect x="4" y="4" width="7" height="7" rx="0.5" />
    <path d="M7.5 4v7M4 7.5h7" />
    {/* Arrow */}
    <path d="M12.5 7.5l2.5-2.5 2.5 2.5" />
    <path d="M15 5v5" />
    {/* PDF file */}
    <rect x="19" y="4" width="7" height="10" rx="1" />
    <path d="M20.5 7h3M20.5 9.5h2.5" />
    {/* Text label "PDF" */}
    <text
      x="22.5"
      y="16.5"
      textAnchor="middle"
      fontSize="4.5"
      fill={BLUE}
      stroke="none"
      style={{ fontFamily: 'sans-serif', fontWeight: 600 }}
    >
      PDF
    </text>
  </ToolIconBase>
);

// Bulk File Renamer: Multiple files with rename arrows
export const BulkRenamerIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* File 1 */}
    <rect x="4" y="4" width="6" height="8" rx="1" />
    <path d="M5.5 6.5h3M5.5 8.5h2" />
    {/* Arrow */}
    <path d="M11.5 8l1.5-1.5 1.5 1.5" />
    <path d="M13 6.5v3" />
    {/* File 1 renamed */}
    <rect x="15" y="4" width="6" height="8" rx="1" />
    <path d="M16.5 6.5h3M16.5 8.5h2" />
    {/* File 2 */}
    <rect x="4" y="13" width="6" height="8" rx="1" />
    <path d="M5.5 15.5h3M5.5 17.5h2" />
    {/* Arrow */}
    <path d="M11.5 17l1.5-1.5 1.5 1.5" />
    <path d="M13 15.5v3" />
    {/* File 2 renamed */}
    <rect x="15" y="13" width="6" height="8" rx="1" />
    <path d="M16.5 15.5h3M16.5 17.5h2" />
  </ToolIconBase>
);

// Text Compare: Two documents with diff marks
export const TextCompareIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Document 1 */}
    <rect x="3" y="3" width="7" height="9" rx="1" />
    <path d="M4.5 5.5h4M4.5 7.5h3M4.5 9.5h2" />
    {/* Diff mark (red line) */}
    <path d="M4.5 7.5h3" stroke="#ef4444" strokeWidth="2" />
    {/* Document 2 */}
    <rect x="14" y="3" width="7" height="9" rx="1" />
    <path d="M15.5 5.5h4M15.5 7.5h3M15.5 9.5h2" />
    {/* Diff mark (green line) */}
    <path d="M15.5 7.5h3" stroke="#22c55e" strokeWidth="2" />
    {/* Compare arrows */}
    <path d="M11 7.5l1.5-1 1.5 1" />
    <path d="M12.5 6.5v2" />
  </ToolIconBase>
);

// Image to Text: Image with arrow to text lines
export const ImageToTextIcon = ({ className }: { className?: string }) => (
  <ToolIconBase className={className}>
    {/* Image frame */}
    <rect x="4" y="4" width="6" height="6" rx="0.5" />
    <circle cx="5.5" cy="5.5" r="0.5" fill={BLUE} stroke="none" />
    <path d="M4 7l1.5-1.5 2 2 1.5-1.5" />
    {/* Arrow */}
    <path d="M11.5 7l2-2 2 2" />
    <path d="M13.5 5v4" />
    {/* Text lines */}
    <path d="M16.5 5h4M16.5 7h3.5M16.5 9h3" />
  </ToolIconBase>
);
