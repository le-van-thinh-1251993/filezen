import {
  FileImage,
  FileArchive,
  Scissors,
  Combine,
  RotateCcw,
  LucideIcon,
  Scaling,
  FileText,
  Copy,
  FileDown,
  Images,
  Lock,
  Stamp,
  FileSpreadsheet,
  FileJson,
  Table,
  Type,
  CaseSensitive,
  FileCode,
  Link,
  Binary,
  Diff,
  WholeWord,
  QrCode,
  KeyRound,
  AlignLeft,
  FilePenLine,
  Video
} from "lucide-react";

export interface Tool {
  name: string;
  description: string;
  href: string;
  icon: LucideIcon;
  badge?: "New" | "Updated";
  isPremium?: boolean;
}

export interface ToolCategory {
  id: string;
  name: string;
  description: string;
  icon: LucideIcon;
  color: string;
  tools: Tool[];
}

export const toolCategories: ToolCategory[] = [
  {
    id: "pdf-tools",
    name: "PDF Tools",
    description: "A collection of tools to process and manipulate PDF files.",
    icon: FileArchive,
    color: "hsl(var(--red-600))",
    tools: [
      {
        name: "PDF to Word",
        description: "Convert PDF files to editable Word documents (.docx).",
        href: "/tools/pdf/to-word",
        icon: FileDown,
      },
      {
        name: "PDF to Image",
        description: "Convert PDF pages to PNG or JPG images.",
        href: "/tools/pdf/to-image",
        icon: Images,
      },
      {
        name: "Compress PDF",
        description: "Reduce the file size of your PDF files.",
        href: "/tools/pdf/compress",
        icon: FileArchive,
      },
      {
        name: "Merge PDF",
        description: "Combine multiple PDF files into one.",
        href: "/tools/pdf/merge",
        icon: Combine,
      },
      {
        name: "Split PDF",
        description: "Extract pages from a PDF file.",
        href: "/tools/pdf/split",
        icon: Scissors,
      },
      {
        name: "Rotate PDF",
        description: "Rotate pages in a PDF file.",
        href: "/tools/pdf/rotate",
        icon: RotateCcw,
      },
      {
        name: "Protect PDF",
        description: "Add password protection to your PDF files.",
        href: "/tools/pdf/protect-pdf",
        icon: Lock,
        badge: "New",
      },
    ],
  },
  {
    id: "image-tools",
    name: "Image Tools",
    description: "Tools for converting and editing images.",
    icon: FileImage,
    color: "hsl(var(--blue-600))",
    tools: [
      {
        name: "Convert to JPG",
        description: "Convert various image formats to JPG.",
        href: "/tools/image/to-jpg",
        icon: FileImage,
      },
      {
        name: "Convert to PNG",
        description: "Convert various image formats to PNG.",
        href: "/tools/image/to-png",
        icon: FileImage,
      },
      {
        name: "Convert to WebP",
        description: "Convert images to the modern WebP format.",
        href: "/tools/image/to-webp",
        icon: FileImage,
      },
      {
        name: "Resize Image",
        description: "Easily resize your images to any dimension.",
        href: "/tools/image/resize-image",
        icon: Scaling,
      },
      {
        name: "Watermark Image",
        description: "Add text or image watermarks to your photos.",
        href: "/tools/image/watermark-image",
        icon: Stamp,
        badge: "New",
      },
    ],
  },
  {
    id: "word-tools",
    name: "Word Tools",
    description: "Tools for processing Microsoft Word documents.",
    icon: FileText,
    color: "hsl(var(--green-600))",
    tools: [
      {
        name: "Word to PDF",
        description: "Convert Word documents (.docx) to PDF.",
        href: "/tools/word/to-pdf",
        icon: FileDown,
        badge: "New",
      },
      {
        name: "Document to Text",
        description: "Extract text from Word, PDF, Excel, and Text files.",
        href: "/tools/word/convert-word",
        icon: FileText,
      },
      {
        name: "Text Duplicate Finder",
        description: "Find duplicate text lines in Word documents.",
        href: "/tools/word/text-duplicate",
        icon: Copy,
      },
    ],
  },
  {
    id: "excel-tools",
    name: "Excel Tools",
    description: "Convert and process Excel spreadsheets.",
    icon: FileSpreadsheet,
    color: "hsl(var(--emerald-600))",
    tools: [
      {
        name: "CSV to Excel",
        description: "Convert CSV files to Excel (.xlsx).",
        href: "/tools/excel/csv-to-excel",
        icon: Table,
        badge: "New"
      },
      {
        name: "JSON to Excel",
        description: "Convert JSON data to Excel spreadsheets.",
        href: "/tools/excel/json-to-excel",
        icon: FileJson,
        badge: "New"
      }
    ]
  },
  {
    id: "text-tools",
    name: "Text Tools",
    description: "Analyze, parse, and convert text content.",
    icon: Type,
    color: "hsl(var(--orange-600))",
    tools: [
      {
        name: "Word Counter",
        description: "Count words, characters, and sentences.",
        href: "/tools/text/word-counter",
        icon: Type,
      },
      {
        name: "Case Converter",
        description: "Change text case (uppercase, lowercase, title case).",
        href: "/tools/text/case-converter",
        icon: CaseSensitive,
      },
      {
        name: "JSON Parser/Formatter",
        description: "Validate and format JSON data.",
        href: "/tools/text/json-text",
        icon: FileJson,
      },
      {
        name: "CSV to JSON",
        description: "Convert CSV data to JSON format.",
        href: "/tools/text/csv-to-json",
        icon: FileCode,
      },
      {
        name: "URL Encoder/Decoder",
        description: "Encode or decode URL strings.",
        href: "/tools/text/url-encoder",
        icon: Link,
      },
      {
        name: "Base64 Encoder/Decoder",
        description: "Convert text or files to Base64.",
        href: "/tools/text/base64-text",
        icon: Binary,
      },
      {
        name: "Text Compare",
        description: "Compare two texts and find differences.",
        href: "/tools/text/text-compare",
        icon: Diff,
      },
      {
        name: "Review Duplicate Lines",
        description: "Find duplicate lines in text files.",
        href: "/tools/text/client-duplicate",
        icon: WholeWord,
      }
    ]
  },
  {
    id: "video-tools",
    name: "Video Tools",
    description: "Download videos and channels from social platforms.",
    icon: Video,
    color: "hsl(var(--violet-600))",
    tools: [
      {
        name: "Video Downloader",
        description: "Download videos from TikTok, Douyin, YouTube, Facebook, Drive and web links.",
        href: "/tools/video/tiktok-downloader",
        icon: Video,
        badge: "New",
      },
    ]
  },
  {
    id: "generator-tools",
    name: "Generator Tools",
    description: "Generate content, codes, and secure passwords.",
    icon: FilePenLine,
    color: "hsl(var(--purple-600))",
    tools: [
      {
        name: "QR Code Generator",
        description: "Create QR codes for links, text, and more.",
        href: "/tools/generator/qr-code",
        icon: QrCode,
      },
      {
        name: "Password Generator",
        description: "Generate strong, secure passwords.",
        href: "/tools/generator/password",
        icon: KeyRound,
      },
      {
        name: "Lorem Ipsum Generator",
        description: "Generate placeholder text for designs.",
        href: "/tools/generator/lorem-ipsum",
        icon: AlignLeft,
      },
      {
        name: "Cover Letter Generator",
        description: "Create professional cover letters.",
        href: "/tools/generator/cover-gene",
        icon: FilePenLine,
      }
    ]
  }
];

export const allTools: Tool[] = toolCategories.flatMap(
  (category) => category.tools
);