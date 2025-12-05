"use client";

import React, { useState, useEffect, useCallback } from "react";
import { UploadCloud, File as FileIcon, X, PlusCircle, GripVertical } from "lucide-react";
import { useDropzone } from "react-dropzone";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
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

export function FileUploader({
  name,
  files = [], // Thêm giá trị mặc định là mảng rỗng
  setFiles,
  selectedFiles,
  setSelectedFiles,
  onImageLoad,
  accept,
  multiple = false,
}: FileUploaderProps) {
  const [previews, setPreviews] = useState<Map<string, string>>(new Map());

  // Sử dụng useCallback để ngăn việc tạo lại hàm onDrop trên mỗi lần render
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length) {
      const newFilesWithId = acceptedFiles.map(file => ({ file, id: uuidv4() }));
      setFiles(prevFiles => multiple ? [...prevFiles, ...newFilesWithId] : newFilesWithId);

      // Tạo preview cho các file mới
      const newPreviews = new Map(previews);
      newFilesWithId.forEach(fileWithId => {
        newPreviews.set(fileWithId.id, URL.createObjectURL(fileWithId.file));
      });
      setPreviews(newPreviews);
    }
  }, [multiple, setFiles, previews]);

  // Sử dụng useEffect để quản lý vòng đời của preview URLs
  useEffect(() => {
    // Hàm dọn dẹp: thu hồi tất cả các URL còn lại khi component bị unmount
    return () => {
      previews.forEach(url => URL.revokeObjectURL(url)); // previews ở đây là Map, không cần dependency
    };
  }, []); // Chỉ chạy một lần khi mount và cleanup khi unmount

  // Cảm biến cho dnd-kit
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
    noClick: true, // Vô hiệu hóa click mặc định để xử lý thủ công
    noKeyboard: true,
  });

  const removeFile = (fileId: string) => {
    const newFiles = files.filter((f) => f.id !== fileId);
    setFiles(newFiles);
    // Xóa và thu hồi URL của file bị xóa
    setPreviews(prev => {
      const newPreviews = new Map(prev);
      URL.revokeObjectURL(newPreviews.get(fileId)!);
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
      {/* 
        Luôn render input của dropzone nhưng ẩn nó đi.
        Điều này đảm bảo hàm `open` luôn hoạt động vì input luôn có trong DOM.
      */}
      <input {...getInputProps()} name={name} />
      
      {files.length === 0 ? (
        /* Sửa lỗi: Thay thế <label> bằng <div> để tránh xung đột sự kiện click */
        <div
          {...getRootProps()}
          onClick={open} // Kích hoạt mở file khi click
          className="group relative grid h-48 w-full cursor-pointer place-items-center rounded-lg border-2 border-dashed border-muted-foreground/25 px-5 py-2.5 text-center transition hover:bg-muted/25"
        >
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
              {files.map((file, index) => (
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
      )}
      {/* Nút Add more files chỉ hiện khi đã có file và cho phép upload nhiều file */}
      {files.length > 0 && multiple && (
        <Button type="button" variant="outline" className="w-full" onClick={open}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add More Files
        </Button>
      )}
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
      {/* --- FILE PREVIEW --- */}
      <div className="w-full h-64 rounded-md overflow-hidden border bg-background">
        {previewUrl && file.type.startsWith("image/") ? (
          <img 
            src={previewUrl} 
            alt={file.name} 
            className="w-full h-full object-contain" 
            onLoad={(e) => onImageLoad?.({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
          />
        ) : previewUrl && file.type === "application/pdf" ? (
          <object data={previewUrl} type="application/pdf" width="100%" height="100%">
            <p className="p-4 text-sm text-muted-foreground">Your browser does not support PDF previews.</p>
          </object>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">No preview available</div>
        )}
      </div>
    </div>
  );
}