"use client";

import React, { useState, useEffect, useCallback } from "react";
import { UploadCloud, File as FileIcon, X } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { Button } from "./ui/button";

type FileUploaderProps = {
  name: string;
  files: File[];
  onFilesChange: (files: File[]) => void;
  accept: Record<string, string[]>;
  onImageLoad?: (dimensions: { width: number; height: number }) => void;
  multiple?: boolean;
};

export function FileUploader({
  name,
  files = [], // Thêm giá trị mặc định là mảng rỗng
  onFilesChange = () => {}, // Thêm giá trị mặc định là hàm rỗng
  onImageLoad,
  accept,
  multiple = false,
}: FileUploaderProps) {
  const [previews, setPreviews] = useState<string[]>([]);

  // Sử dụng useCallback để ngăn việc tạo lại hàm onDrop trên mỗi lần render
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length) {
      onFilesChange(acceptedFiles);
    }
  }, [onFilesChange]);

  // Sử dụng useEffect để quản lý vòng đời của preview URLs
  useEffect(() => {
    // Tạo preview URLs khi files thay đổi
    const newPreviews = files.map((file) => URL.createObjectURL(file));
    setPreviews(newPreviews);

    // Hàm dọn dẹp: thu hồi các URL để tránh rò rỉ bộ nhớ
    return () => {
      newPreviews.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [files]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    multiple,
  });

  const removeFile = (file: File) => {
    const newFiles = files.filter((f) => f !== file);
    onFilesChange(newFiles);
  };

  return (
    <div className="space-y-4">
      {files.length === 0 ? (
        /* Sửa lỗi: Thay thế <label> bằng <div> để tránh xung đột sự kiện click */
        <div
          {...getRootProps()}
          className="group relative grid h-48 w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed border-muted-foreground/25 px-5 py-2.5 text-center transition hover:bg-muted/25"
        >
          <input {...getInputProps()} />
          <div className="flex flex-col items-center justify-center gap-4 sm:px-5">
            <UploadCloud className="h-8 w-8 text-muted-foreground" />
            {isDragActive ? (
              <p className="font-medium text-muted-foreground">Drop the files here...</p>
            ) : (
              <>
                <p className="font-medium text-muted-foreground">Kéo & thả file vào đây, hoặc nhấn để chọn file</p>
                <p className="text-sm text-muted-foreground">Vui lòng tải file đúng định dạng</p>
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {files.map((file, index) => {
            return (
              <div key={`${file.name}-${index}`} className="p-4 bg-muted/20 rounded-lg space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileIcon className="h-6 w-6 text-muted-foreground" />
                    <span className="font-medium text-sm truncate max-w-xs">{file.name}</span>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => removeFile(file)} className="h-8 w-8">
                    <X className="h-4 w-4" />
                  </Button>
                </div>
                {/* --- FILE PREVIEW --- */}
                <div className="w-full h-64 rounded-md overflow-hidden border bg-background">
                  {previews[index] && file.type.startsWith("image/") ? (
                    <img 
                      src={previews[index]} 
                      alt={file.name} 
                      className="w-full h-full object-contain" 
                      onLoad={(e) => {
                        onImageLoad?.({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight });
                      }}
                    />
                  ) : previews[index] && file.type === "application/pdf" ? (
                    <object data={previews[index]} type="application/pdf" width="100%" height="100%">
                      <p className="p-4 text-sm text-muted-foreground">
                        Your browser does not support PDF previews.
                      </p>
                    </object>
                  ) : (
                    <div className="flex items-center justify-center h-full text-muted-foreground">
                      No preview available
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}