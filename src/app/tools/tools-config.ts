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
        href: "/tools/words/convert-word",
        icon: FileText,
      },
      {
        name: "Text Duplicate Finder",
        description: "Find duplicate text lines in Word documents.",
        href: "/tools/words/text-duplicate",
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
  }
];

export const allTools: Tool[] = toolCategories.flatMap(
  (category) => category.tools
);