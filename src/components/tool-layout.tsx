"use client";

import { FileUpload } from "@/components/file-upload";
import { LucideIcon } from "lucide-react";
import { Accept } from "react-dropzone";

interface ToolLayoutProps {
  title: string;
  description: string;
  action: (formData: FormData) => Promise<any>;
  accept: Accept;
  multiple?: boolean;
  submitButtonText?: string;
  submitButtonIcon?: LucideIcon;
  children?: React.ReactNode;
}

export function ToolLayout(props: ToolLayoutProps) {
  return (
    <div className="container max-w-4xl mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold">{props.title}</h1>
        <p className="text-lg text-muted-foreground mt-2">{props.description}</p>
      </div>
      <FileUpload {...props} />
    </div>
  );
}