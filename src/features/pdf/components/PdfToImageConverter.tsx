"use client";

import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { Download } from "lucide-react";
import JSZip from "jszip";

interface PdfToImageConverterProps {
  file: File;
  format: string;
  quality: number;
  onComplete?: (downloadUrl: string, fileName: string) => void;
}

export function PdfToImageConverter({
  file,
  format,
  quality,
  onComplete,
}: PdfToImageConverterProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Setup pdfjsLib global when component mounts
  useEffect(() => {
    const setupPdfJs = async () => {
      if (typeof window !== 'undefined' && !(window as any).pdfjsLib) {
        try {
          const pdfjsLib = await import("pdfjs-dist");
          (window as any).pdfjsLib = pdfjsLib;
          
          // Set worker source - use unpkg CDN
          if (pdfjsLib.GlobalWorkerOptions) {
            pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
          }
        } catch (error) {
          console.error("Failed to setup pdfjsLib:", error);
        }
      }
    };
    
    setupPdfJs();
  }, []);

  const convertPdfToImages = async () => {
    if (isProcessing) return;

    setIsProcessing(true);
    setProgress(0);
    setDownloadUrl(null);
    setFileName(null);
    abortControllerRef.current = new AbortController();

    try {
      // Setup pdfjsLib
      const pdfjsLib = await import("pdfjs-dist");
      
      // Set worker source - use unpkg CDN
      if (pdfjsLib.GlobalWorkerOptions && !pdfjsLib.GlobalWorkerOptions.workerSrc) {
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;
      }

      setProgress(10);

      // Read PDF file as ArrayBuffer
      const arrayBuffer = await file.arrayBuffer();
      const uint8Array = new Uint8Array(arrayBuffer);

      setProgress(20);

      // Load PDF document (disable worker for client-side)
      const loadingTask = pdfjsLib.getDocument({ 
        data: uint8Array,
        useWorkerFetch: false,
        isEvalSupported: false,
        useSystemFonts: true,
      });
      const pdfDocument = await loadingTask.promise;
      const pageCount = pdfDocument.numPages;

      setProgress(30);

      // Convert each page to image
      const imageBlobs: Blob[] = [];
      const scale = 2.0; // High quality (300 DPI)
      
      for (let pageNum = 1; pageNum <= pageCount; pageNum++) {
        if (abortControllerRef.current?.signal.aborted) {
          return;
        }

        const page = await pdfDocument.getPage(pageNum);
        
        // Calculate viewport with scale
        const viewport = page.getViewport({ scale });
        
        // Create canvas
        const canvas = document.createElement("canvas");
        const context = canvas.getContext("2d");
        
        if (!context) {
          throw new Error("Could not get canvas context");
        }

        canvas.height = viewport.height;
        canvas.width = viewport.width;

        // Render PDF page to canvas
        const renderContext = {
          canvasContext: context,
          viewport: viewport,
          canvas: canvas,
        };

        await page.render(renderContext).promise;

        setProgress(30 + (pageNum / pageCount) * 50);

        // Convert canvas to blob with quality
        let blob: Blob;
        if (format === "jpg" || format === "jpeg") {
          blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error("Failed to create blob"))),
              "image/jpeg",
              quality / 100
            );
          });
        } else if (format === "webp") {
          blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error("Failed to create blob"))),
              "image/webp",
              quality / 100
            );
          });
        } else {
          // PNG (lossless)
          blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
              (b) => (b ? resolve(b) : reject(new Error("Failed to create blob"))),
              "image/png"
            );
          });
        }

        imageBlobs.push(blob);
      }

      if (abortControllerRef.current?.signal.aborted) {
        return;
      }

      setProgress(85);

      // Create download
      let finalDownloadUrl: string;
      let finalFileName: string;

      if (imageBlobs.length === 1) {
        // Single page: download image directly
        finalDownloadUrl = URL.createObjectURL(imageBlobs[0]);
        finalFileName = file.name.replace(/\.pdf$/i, `.${format}`);
      } else {
        // Multiple pages: create ZIP file
        const zip = new JSZip();

        imageBlobs.forEach((blob, index) => {
          const pageNum = String(index + 1).padStart(3, "0");
          zip.file(`page_${pageNum}.${format}`, blob);
        });

        const zipBlob = await zip.generateAsync({ type: "blob" });
        finalDownloadUrl = URL.createObjectURL(zipBlob);
        finalFileName = file.name.replace(/\.pdf$/i, "_images.zip");
      }

      setDownloadUrl(finalDownloadUrl);
      setFileName(finalFileName);
      setProgress(100);

      if (onComplete) {
        onComplete(finalDownloadUrl, finalFileName);
      }

      toast.success("Conversion complete!", {
        description: `${imageBlobs.length} page(s) converted successfully.`,
      });

    } catch (error) {
      console.error("PDF to Image conversion error:", error);
      toast.error("Conversion failed", {
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownload = () => {
    if (downloadUrl && fileName) {
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="space-y-4">
      {!isProcessing && (
        <Button onClick={convertPdfToImages} className="w-full">
          {downloadUrl ? "Convert Again" : "Convert to Images"}
        </Button>
      )}

      {isProcessing && (
        <div className="space-y-2">
          <Progress value={progress} className="w-full" />
          <p className="text-sm text-center text-muted-foreground">
            Converting... {Math.round(progress)}%
          </p>
        </div>
      )}

      {downloadUrl && (
        <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center">
          <h3 className="text-lg font-bold text-green-800 dark:text-green-400 mb-2">
            Success!
          </h3>
          <p className="text-sm text-green-700 dark:text-green-300 mb-4">
            Your PDF has been converted to images.
          </p>
          <Button
            onClick={handleDownload}
            className="bg-green-600 hover:bg-green-700 text-white w-full"
          >
            <Download className="mr-2 h-4 w-4" /> Download {fileName}
          </Button>
        </div>
      )}
    </div>
  );
}






