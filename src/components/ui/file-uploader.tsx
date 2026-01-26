"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { UploadCloud, File as FileIcon, X, PlusCircle, GripVertical } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useLanguage } from "@/components/language-context";
import mammoth from "mammoth";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { v4 as uuidv4 } from 'uuid';

export type FileWithId = {
  id: string;
  file: File;
};

type FileUploaderProps = {
  name: string;
  files: FileWithId[];
  setFiles: React.Dispatch<React.SetStateAction<FileWithId[]>>;
  selectedFiles: Set<FileWithId>;
  setSelectedFiles: React.Dispatch<React.SetStateAction<Set<FileWithId>>>;
  accept: Record<string, string[]>;
  onImageLoad?: (dimensions: { width: number; height: number }) => void;
  multiple?: boolean;
};

// Helper để tạo chuỗi mô tả các định dạng file được chấp nhận
function getAcceptDescription(accept: Record<string, string[]>): string {
  if (!accept) return "All files";

  // Lấy tất cả extensions từ values của object accept
  const extensions = Object.values(accept).flat();

  if (extensions.length === 0) return "All files";

  // Loại bỏ dấu chấm, chuyển sang chữ hoa và lọc trùng lặp
  const uniqueExtensions = Array.from(new Set(
    extensions.map(ext => ext.replace('.', '').toUpperCase())
  ));

  return uniqueExtensions.join(", ");
}

export function FileUploader({
  name,
  files = [],
  setFiles,
  selectedFiles,
  setSelectedFiles,
  onImageLoad,
  accept,
  multiple = false,
}: FileUploaderProps) {
  // 2. Sử dụng hook để lấy từ điển t
  const { t } = useLanguage();

  const [previews, setPreviews] = useState<Map<string, string>>(new Map());

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length) {
      // If not multiple, revoke old previews before replacing
      if (!multiple) {
        setPreviews(prev => {
          prev.forEach(url => URL.revokeObjectURL(url));
          return new Map();
        });
      }

      const newFilesWithId = acceptedFiles.map(file => ({ file, id: uuidv4() }));
      setFiles(prevFiles => multiple ? [...prevFiles, ...newFilesWithId] : newFilesWithId);

      setPreviews(prev => {
        const newPreviews = new Map(multiple ? prev : new Map());
        newFilesWithId.forEach(fileWithId => {
          newPreviews.set(fileWithId.id, URL.createObjectURL(fileWithId.file));
        });
        return newPreviews;
      });
    }
  }, [multiple, setFiles]);

  // Track active URLs for cleanup on unmount
  const previewsRef = React.useRef<Set<string>>(new Set());

  // Update ref whenever previews change (side effect)
  useEffect(() => {
    // We don't cleanup here to avoid revoking valid URLs during updates
    previews.forEach(url => previewsRef.current.add(url));
  }, [previews]);

  // Cleanup only on unmount
  useEffect(() => {
    const currentPreviews = previewsRef.current;
    return () => {
      currentPreviews.forEach(url => URL.revokeObjectURL(url));
    };
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept,
    multiple,
    noClick: true,
    noKeyboard: true,
  });

  const removeFile = (fileId: string) => {
    const newFiles = files.filter((f) => f.id !== fileId);
    setFiles(newFiles);
    setPreviews(prev => {
      const newPreviews = new Map(prev);
      const url = newPreviews.get(fileId)!;
      URL.revokeObjectURL(url);
      previewsRef.current.delete(url);
      newPreviews.delete(fileId);
      return newPreviews;
    });
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setFiles((items: FileWithId[]) => {
        const oldIndex = items.findIndex((item) => item.id === active.id);
        const newIndex = items.findIndex((item) => item.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleCheckboxChange = (file: FileWithId, checked: boolean) => {
    setSelectedFiles(prev => {
      const newSet = new Set(prev);
      if (checked) {
        newSet.add(file);
      } else {
        newSet.delete(file);
      }
      return newSet;
    });
  };

  return (
    <div className="space-y-4">
      <input {...getInputProps()} name={name} />
      {files.length === 0 ? (
        <div
          {...getRootProps()}
          onClick={open}
          className="group relative grid h-32 w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed border-muted-foreground/25 px-5 py-2.5 text-center transition hover:bg-muted/25"
        >
          <div className="flex flex-col items-center justify-center gap-2 sm:px-5">
            <UploadCloud className="h-6 w-6 text-muted-foreground" />
            {isDragActive ? (
              // 3. Thay text cứng bằng biến t
              <p className="font-medium text-muted-foreground">{t.dragDrop}</p>
            ) : (
              <>
                <p className="font-medium text-muted-foreground">{t.dragDrop}</p>
                <p className="text-sm text-muted-foreground">
                  {/* Hiển thị text phù hợp tùy vào việc cho phép upload nhiều file hay 1 file */}
                  {multiple ? t.uploadMultiple : t.uploadSingle}
                </p>
                <div className="mt-2 text-xs text-muted-foreground/70 bg-muted/50 px-3 py-1 rounded-full">
                  {/* Hiển thị danh sách file được chấp nhận */}
                  {t['ui.supports'] || 'Supports'}: {getAcceptDescription(accept)}
                </div>
              </>
            )}
          </div>
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <SortableContext
            items={files.map(f => f.id)}
            strategy={verticalListSortingStrategy}
          >
            <div className="space-y-4">
              {files.map((file) => (
                <SortableFileItem
                  key={file.id}
                  fileWithId={file}
                  previewUrl={previews.get(file.id) || ""}
                  onRemove={removeFile}
                  onImageLoad={onImageLoad}
                  isSelected={selectedFiles.has(file)}
                  onSelectChange={handleCheckboxChange}
                  isMulti={multiple}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )
      }
      {
        files.length > 0 && (
          <Button type="button" variant="outline" className="w-full" onClick={open}>
            <PlusCircle className="mr-2 h-4 w-4" />
            {multiple ? (t.addMoreFiles || "Add More Files") : (t.changeFile || "Change File")}
          </Button>
        )
      }
    </div >
  );
}

function WordPreview({ file }: { file: File }) {
  const [text, setText] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const extractText = async () => {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setText(result.value);
      } catch (err) {
        console.error("Failed to extract Word text:", err);
        setText("Failed to preview Word document");
      } finally {
        setLoading(false);
      }
    };

    extractText();
  }, [file]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <FileIcon className="h-12 w-12 text-blue-500 animate-pulse" />
          <p className="text-sm text-muted-foreground">Loading preview...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto bg-white dark:bg-slate-900 p-6">
      <div className="mb-4 flex items-center gap-2 pb-3 border-b">
        <FileIcon className="h-5 w-5 text-blue-500" />
        <div className="flex-1 min-w-0">
          <p className="font-medium text-sm truncate">{file.name}</p>
          <p className="text-xs text-muted-foreground">
            {(file.size / 1024).toFixed(2)} KB
          </p>
        </div>
      </div>
      <div className="prose prose-sm dark:prose-invert max-w-none">
        <pre className="whitespace-pre-wrap text-xs leading-relaxed font-sans">
          {text || "No text content found"}
        </pre>
      </div>
    </div>
  );
}

interface SortableFileItemProps {
  fileWithId: FileWithId;
  previewUrl: string;
  onRemove: (fileId: string) => void;
  onImageLoad?: (dimensions: { width: number; height: number }) => void;
  isSelected: boolean;
  onSelectChange: (file: FileWithId, checked: boolean) => void;
  isMulti: boolean;
}

function SortableFileItem({ fileWithId, previewUrl, onRemove, onImageLoad, isSelected, onSelectChange, isMulti }: SortableFileItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
  } = useSortable({ id: fileWithId.id });

  const { file } = fileWithId;
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div ref={setNodeRef} style={style} className="p-4 bg-muted/20 rounded-lg space-y-4 touch-none">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isMulti && (
            <div className="flex items-center gap-3">
              <GripVertical {...attributes} {...listeners} className="cursor-grab text-muted-foreground" />
              <Checkbox
                checked={isSelected}
                onCheckedChange={(checked) => onSelectChange(fileWithId, !!checked)}
                aria-label={`Select file ${file.name}`}
              />
            </div>
          )}
          <FileIcon className="h-6 w-6 text-muted-foreground" />
          <span className="font-medium text-sm truncate max-w-xs">{file.name}</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => onRemove(fileWithId.id)} className="h-8 w-8">
          <X className="h-4 w-4" />
        </Button>
      </div>
      <div className="relative w-full h-48 rounded-md overflow-hidden border bg-background">
        {previewUrl && file.type.startsWith("image/") ? (
          <Image
            src={previewUrl}
            alt={file.name}
            className="object-contain"
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            onLoad={(e) => onImageLoad?.({
              width: (e.target as HTMLImageElement).naturalWidth,
              height: (e.target as HTMLImageElement).naturalHeight
            })}
            onError={() => {
              console.error("Failed to load image preview:", file.name);
            }}
          />
        ) : previewUrl && file.type === "application/pdf" ? (
          <object data={previewUrl} type="application/pdf" width="100%" height="100%">
            <p className="p-4 text-sm text-muted-foreground">Your browser does not support PDF previews.</p>
          </object>
        ) : file.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ? (
          <WordPreview file={file} />
        ) : file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || file.type === "application/vnd.ms-excel" ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 p-6">
            <FileIcon className="h-16 w-16 text-green-500" />
            <div className="text-center space-y-2">
              <p className="font-medium text-sm">{file.name}</p>
              <p className="text-xs text-muted-foreground">
                {(file.size / 1024).toFixed(2)} KB
              </p>
              <p className="text-xs text-muted-foreground">Microsoft Excel Spreadsheet</p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">No preview available</div>
        )}
      </div>
    </div>
  );
}