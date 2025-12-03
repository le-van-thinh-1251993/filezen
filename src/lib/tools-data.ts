import { FileJson, FileText, ImageIcon, Shuffle, Scissors, FileUp, Layers, FileImage, FileCode, Book, Text } from "lucide-react";

export const toolCategories = [
  {
    id: "pdf-tools", name: "PDF Tools", icon: FileText,
    tools: [
      { name: "Merge PDF", href: "/tools/merge-pdf", icon: Shuffle, isPremium: false },
      { name: "Split PDF", href: "/tools/split-pdf", icon: Scissors, isPremium: true },
      { name: "Compress PDF", href: "/tools/compress-pdf", icon: FileUp, isPremium: false },
    ],
  },
  {
    id: "image-tools", name: "Image Tools", icon: ImageIcon,
    tools: [
      { name: "Resize Image", href: "/tools/resize-image", icon: Layers, isPremium: false },
      { name: "Convert Image", href: "/tools/convert-image", icon: FileImage, isPremium: false },
      { name: "Compress Image", href: "/tools/compress-image", icon: FileUp, isPremium: true },
    ],
  },
  {
    id: "text-tools", name: "Text Tools", icon: Text,
    tools: [
      { name: "Base64 Encode/Decode", href: "/tools/base64", icon: FileCode, isPremium: false },
      { name: "JSON Beautify", href: "/tools/json-beautify", icon: FileJson, isPremium: false },
    ],
  },
  {
    id: "template-generator", name: "Template Generator", icon: Book,
    tools: [
      { name: "Cover Letter", href: "/tools/cover-letter-generator", icon: FileText, isPremium: false },
    ],
  },
];