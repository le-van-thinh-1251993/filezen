import { ArrowRightLeft } from "lucide-react";
import type { ToolCategory } from "./types";

// Import đủ bộ icon (bao gồm Base64Icon, JsonIcon mới)
import { 
  PdfIcon, WordIcon, ExcelIcon, ImageIcon, TextIcon, GeneratorIcon, 
  MergeIcon, SplitIcon, CompressIcon, EditIcon, ResizeIcon, ConvertIcon,
  CsvIcon, LetterIcon, Base64Icon, JsonIcon 
} from "@/components/custom-icons";

export const toolCategories: ToolCategory[] = [
  {
    id: "pdf-tools",
    name: "PDF Tools",
    icon: PdfIcon,
    color: "#e53e3e", // Ví dụ: màu đỏ
    tools: [
      { name: "Merge PDF", href: "/tools/pdf/merge-pdf", icon: MergeIcon, isPremium: false, description: "Combine multiple PDF files into a single document." },
      { name: "Split PDF", href: "/tools/pdf/split-pdf", icon: SplitIcon, isPremium: true, description: "Extract one or more pages from a PDF file.", isNew: true },
      { name: "Compress PDF", href: "/tools/pdf/compress-pdf", icon: CompressIcon, isPremium: false, description: "Reduce the file size of your PDF while optimizing for quality." },
      { name: "Edit PDF", href: "/tools/pdf/edit-pdf", icon: EditIcon, isPremium: false, description: "Rotate and organize PDF pages.", isNew: true },
    ],
  },
  {
    id: "image-tools",
    name: "Image Tools",
    icon: ImageIcon,
    color: "#3b82f6", // Ví dụ: màu xanh dương
    tools: [
      { name: "Resize Image", href: "/tools/image/resize-image", icon: ResizeIcon, isPremium: false, description: "Resize an image by defining new dimensions in pixels." },
      { name: "Convert Image", href: "/tools/image/convert-image", icon: ConvertIcon, isPremium: false, description: "Convert your images to JPG, PNG, or WEBP format." },
      { name: "Compress Image", href: "/tools/image/compress-image", icon: CompressIcon, isPremium: true, description: "Reduce image file size while maintaining good quality." },
      { name: "Edit Image", href: "/tools/image/edit-image", icon: EditIcon, isPremium: false, description: "Rotate, flip, and apply filters to images.", isNew: true },
    ],
  },
  {
    id: "word-tools",
    name: "Word Tools",
    icon: WordIcon,
    tools: [
      { name: "Word to Text", href: "/tools/words/convert-word", icon: ConvertIcon, isPremium: false, description: "Extract text from DOCX files." },
      { name: "Convert from Word", href: "/tools/words/convert-word", icon: ArrowRightLeft, isPremium: false, description: "Convert Word documents to other formats." },
    ],
  },
  {
    id: "excel-tools",
    name: "Excel Tools",
    icon: ExcelIcon,
    tools: [
      // Tool 1: Dùng icon CsvIcon
      { name: "Excel to CSV", href: "/tools/excel/convert-excel", icon: CsvIcon, isPremium: false, description: "Convert Excel files to CSV format." },
      // Tool 2: Dùng icon ArrowRightLeft (Khác biệt)
      { name: "Convert from Excel", href: "/tools/excel/convert-excel", icon: ArrowRightLeft, isPremium: false, description: "Convert Excel files to other formats." },
    ],
  },
  {
    id: "text-tools",
    name: "Text Tools",
    icon: TextIcon,
    tools: [
      // Tool 1: Dùng Base64Icon
      { name: "Base64 Encode/Decode", href: "/tools/text/base64-text", icon: Base64Icon, isPremium: false, description: "Encode your data to Base64 or decode it back." },
      // Tool 2: Dùng JsonIcon (Khác biệt)
      { name: "JSON Beautify", href: "/tools/text/json-text", icon: JsonIcon, isPremium: false, description: "Format and beautify your JSON data for readability." },
    ],
  },
  {
    id: "template-generator",
    name: "Generator",
    icon: GeneratorIcon,
    tools: [
      { 
        name: "Cover Letter", 
        href: "/tools/generator/cover-gene", 
        icon: LetterIcon, 
        isPremium: false, 
        description: "Create a professional cover letter from a simple form." 
      },
    ],
  },
];