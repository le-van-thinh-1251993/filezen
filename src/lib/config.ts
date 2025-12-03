import { Tool } from "./types";
import {
  FileJson,
  Combine,
  Scissors,
  Minimize,
  Expand,
  Image,
  ArrowRightLeft,
  Fingerprint,
  FileText,
} from "lucide-react";

// We will create these components later. For now, we just need a placeholder.
const PlaceholderComponent = () => null;

export const ALL_TOOLS: Tool[] = [
  // PDF Tools
  {
    slug: "merge-pdf",
    title: "Merge PDF",
    description: "Combine multiple PDF files into one single document.",
    Icon: Combine,
    category: "PDF",
    component: PlaceholderComponent,
  },
  {
    slug: "split-pdf",
    title: "Split PDF",
    description: "Extract one or more pages from a PDF file.",
    Icon: Scissors,
    category: "PDF",
    component: PlaceholderComponent,
  },
  {
    slug: "compress-pdf",
    title: "Compress PDF",
    description: "Reduce the file size of your PDF while optimizing for quality.",
    Icon: Minimize,
    category: "PDF",
    component: PlaceholderComponent,
    isPremium: true,
  },
  // Image Tools
  {
    slug: "resize-image",
    title: "Resize Image",
    description: "Resize an image by defining new dimensions in pixels.",
    Icon: Expand,
    category: "Image",
    component: PlaceholderComponent,
  },
  {
    slug: "convert-image",
    title: "Convert Image",
    description: "Convert images to JPG, PNG, or WEBP format.",
    Icon: Image,
    category: "Image",
    component: PlaceholderComponent,
  },
  {
    slug: "compress-image",
    title: "Compress Image",
    description: "Reduce the file size of your images for web optimization.",
    Icon: Minimize,
    category: "Image",
    component: PlaceholderComponent,
  },
  // Text Tools
  {
    slug: "base64-encode-decode",
    title: "Base64 Encode/Decode",
    description: "Encode your data to Base64 or decode it back.",
    Icon: ArrowRightLeft,
    category: "Text",
    component: PlaceholderComponent,
  },
  {
    slug: "json-beautify",
    title: "JSON Beautify",
    description: "Format and beautify your JSON data for readability.",
    Icon: FileJson,
    category: "Text",
    component: PlaceholderComponent,
  },
  // Template Generator
  {
    slug: "cover-letter-generator",
    title: "Cover Letter Generator",
    description: "Create a professional cover letter from a simple form.",
    Icon: FileText,
    category: "Templates",
    component: PlaceholderComponent,
    isPremium: true,
  },
];