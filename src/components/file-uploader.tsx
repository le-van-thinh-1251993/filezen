"use client";

import { UploadCloud } from "lucide-react";
import { useDropzone, type DropzoneOptions } from "react-dropzone";
import { twMerge } from "tailwind-merge";

type FileUploaderProps = {
  name: string;
  onFilesAccepted: (files: File[]) => void;
} & DropzoneOptions;

export function FileUploader({
  name,
  onFilesAccepted,
  ...props
}: FileUploaderProps) {
  const { getRootProps, getInputProps, isDragActive, acceptedFiles } = useDropzone({
    ...props,
    onDrop: (acceptedFiles, fileRejections, event) => {
      onFilesAccepted(acceptedFiles);
      // Gọi thêm onDrop từ props nếu có
      props.onDrop?.(acceptedFiles, fileRejections, event);
    },
  });

  return (
    <div>
      <div
        {...getRootProps({
          className: twMerge(
            "group relative grid h-48 w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed border-muted-foreground/25 px-5 py-2.5 text-center transition hover:bg-muted/25",
            "ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
            isDragActive && "border-muted-foreground/50"
          ),
        })}
      >
        <input {...getInputProps({ name })} />
        <div className="flex flex-col items-center justify-center gap-4 sm:px-5">
          <UploadCloud className="h-8 w-8 text-muted-foreground" />
          {isDragActive ? (
            <p className="font-medium text-muted-foreground">Drop the files here</p>
          ) : (
            <>
              <p className="font-medium text-muted-foreground">Kéo & thả file vào đây, hoặc nhấn để chọn file</p>
              <p className="text-sm text-slate-500">Vui lòng tải file đúng định dạng</p>
            </>
          )}
        </div>
      </div>
      {acceptedFiles.length > 0 && (
        <div className="mt-4">
          <p className="font-medium">Accepted files:</p>
          <ul className="list-disc pl-5">
            {acceptedFiles.map((file) => (
              <li key={file.name} className="text-sm text-muted-foreground">{file.name}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}