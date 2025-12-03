import { 
  FileJson, 
  FileText, 
  ImageIcon, 
  Shuffle, 
  Scissors, 
  FileUp, 
  Layers, 
  FileImage, 
  FileCode, 
  Book, 
  Text,
  RotateCw, 
  SlidersHorizontal, 
  FilePenLine, 
  FileSpreadsheet, // Icon Excel
  FileType2        // Icon thay thế cho Word
} from "lucide-react";

export const toolCategories = [
  {
    id: "pdf-tools",
    name: "PDF Tools",
    icon: FileText,
    tools: [
      { name: "Merge PDF", href: "/tools/pdf/merge-pdf", icon: Shuffle, isPremium: false },
      { name: "Split PDF", href: "/tools/pdf/split-pdf", icon: Scissors, isPremium: true },
      { name: "Compress PDF", href: "/tools/pdf/compress-pdf", icon: FileUp, isPremium: false },
      { name: "Edit PDF", href: "/tools/pdf/edit-pdf", icon: RotateCw, isPremium: false, description: "Rotate and organize PDF pages." },
    ],
  },
  {
    id: "image-tools",
    name: "Image Tools",
    icon: ImageIcon,
    tools: [
      { name: "Resize Image", href: "/tools/image/resize-image", icon: Layers, isPremium: false },
      { name: "Convert Image", href: "/tools/image/convert-image", icon: FileImage, isPremium: false },
      { name: "Compress Image", href: "/tools/image/compress-image", icon: FileUp, isPremium: true },
      { name: "Edit Image", href: "/tools/image/edit-image", icon: SlidersHorizontal, isPremium: false, description: "Rotate, flip, and apply filters to images." },
    ],
  },
  {
    id: "word-tools",
    name: "Word Tools",
    icon: FileType2, // <--- Đã sửa thành FileType2 (biểu tượng file văn bản)
    tools: [
      { name: "Word to Text", href: "/tools/words/convert-word", icon: RotateCw, isPremium: false, description: "Convert Word documents to Text." },
      { name: "Convert from Word", href: "/tools/words/convert-word", icon: RotateCw, isPremium: false, description: "Convert Word documents to other formats." },
    ],
  },
  {
    id: "excel-tools",
    name: "Excel Tools",
    icon: FileSpreadsheet,
    tools: [
      { name: "Excel to CSV", href: "/tools/excel/convert-excel", icon: RotateCw, isPremium: false, description: "Convert Excel files to CSV format." },
      { name: "Convert from Excel", href: "/tools/excel/convert-excel", icon: RotateCw, isPremium: false, description: "Convert Excel files to other formats." },
    ],
  },
  {
    id: "text-tools",
    name: "Text Tools",
    icon: Text,
    tools: [
      { name: "Base64 Encode/Decode", href: "/tools/text/base64-text", icon: FileCode, isPremium: false, description: "Encode your data to Base64 or decode it back." },
      { name: "JSON Beautify", href: "/tools/text/json-text", icon: FileJson, isPremium: false, description: "Format and beautify your JSON data for readability." },
    ],
  },
  {
    id: "template-generator",
    name: "Template Generator",
    icon: Book,
    tools: [
      { name: "Cover Letter", href: "/tools/generator/cover-gene", icon: FileText, isPremium: false, description: "Create a professional cover letter from a simple form." },
    ],
  },
];