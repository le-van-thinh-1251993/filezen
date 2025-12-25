"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
// Select components removed - no longer needed
import { Progress } from "@/components/ui/progress";
import { useState, useRef, useEffect } from "react";
import { useLanguage } from "@/components/language-context";
import { Upload, Download, Copy, Check, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { createWorker } from "tesseract.js";

// Language codes kept for Tesseract fallback
const SUPPORTED_LANGUAGES_CODES = [
  "eng", "vie", "chi_sim", "chi_tra", "jpn", "kor", "fra", "deu", "spa", "por", "rus", "ara", "tha"
];

export default function ImageToTextPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState("");
  // Default language for Tesseract fallback (English)
  const [selectedLanguage] = useState("eng");
  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        toast.error(t["tools.image.imageToText.messages.selectImage"] || "Please select an image file");
        return;
      }
      setFile(selectedFile);
      setExtractedText("");
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const extractText = async () => {
    if (!file) {
      toast.error(t["tools.image.imageToText.messages.selectFirst"] || "Please select an image first");
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setProgressStatus(t["tools.image.imageToText.status.initializing"] || "Initializing OCR...");
    setExtractedText("");

    let progressInterval: NodeJS.Timeout | null = null;

    try {
      // Try OCR.space first (auto-detect language)
      let useTesseract = false;
      
      try {
        setProgressStatus(t["tools.image.imageToText.status.callingOCRspace"] || "Calling OCR.space API (auto-detecting language)...");
        setProgress(30);

        progressInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev < 90) {
              return prev + 5;
            }
            return prev;
          });
        }, 500);

        const formData = new FormData();
        formData.append('file', file);
        // Don't send language parameter - OCR.space will auto-detect

        const response = await fetch('/api/tools/image/ocr-space', {
          method: 'POST',
          body: formData,
        });

        const data = await response.json();

        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }

        if (data.success && data.text) {
          setProgress(100);
          setProgressStatus(t["tools.image.imageToText.status.complete"] || "Complete!");
          setExtractedText(data.text);
          toast.success(t["tools.image.imageToText.messages.success"] || "Text extracted successfully!");
          return; // Success with OCR.space
        } else {
          // OCR.space failed, fallback to Tesseract
          console.log("OCR.space failed, falling back to Tesseract.js...");
          useTesseract = true;
        }
      } catch (ocrError) {
        // OCR.space error, fallback to Tesseract
        console.log("OCR.space error, falling back to Tesseract.js:", ocrError);
        useTesseract = true;
      }

      // Fallback to Tesseract.js if OCR.space failed
      if (useTesseract) {
        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }

        setProgressStatus(t["tools.image.imageToText.status.usingTesseract"] || "Using Tesseract.js (fallback)...");
        setProgress(20);

        const worker = await createWorker(selectedLanguage);
        
        setProgressStatus(t["tools.image.imageToText.status.processing"] || "Processing image...");
        setProgress(40);

        // Use a simple progress interval since logger callback can't be cloned
        progressInterval = setInterval(() => {
          setProgress((prev) => {
            if (prev < 90) {
              return prev + 5;
            }
            return prev;
          });
        }, 500);

        const { data } = await worker.recognize(file);

        if (progressInterval) {
          clearInterval(progressInterval);
          progressInterval = null;
        }
        setProgress(100);
        setProgressStatus(t["tools.image.imageToText.status.complete"] || "Complete!");
        setExtractedText(data.text);

        await worker.terminate();
        toast.success(t["tools.image.imageToText.messages.success"] || "Text extracted successfully!");
      }
    } catch (error: any) {
      console.error("OCR Error:", error);
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      toast.error(error.message || (t["tools.image.imageToText.messages.failed"] || "Failed to extract text"));
      setProgressStatus(t["tools.image.imageToText.status.error"] || "Error occurred");
      setProgress(0);
    } finally {
      setIsProcessing(false);
      setTimeout(() => {
        setProgress(0);
        setProgressStatus("");
      }, 2000);
    }
  };

  const handleCopy = async () => {
    if (!extractedText) return;
    try {
      await navigator.clipboard.writeText(extractedText);
      setCopied(true);
      toast.success(t["tools.image.imageToText.messages.copied"] || "Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(t["tools.image.imageToText.messages.copyFailed"] || "Failed to copy");
    }
  };

  const handleDownload = () => {
    if (!extractedText) return;
    const blob = new Blob([extractedText], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = file ? `${file.name.replace(/\.[^/.]+$/, "")}.txt` : "extracted-text.txt";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success(t["tools.image.imageToText.messages.downloaded"] || "Text downloaded!");
  };

  // Cleanup interval on unmount
  useEffect(() => {
    return () => {
      // Cleanup handled in extractText function
    };
  }, []);

  const reset = () => {
    setFile(null);
    setImagePreview(null);
    setExtractedText("");
    setProgress(0);
    setProgressStatus("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-6">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold tracking-tight">
            {t["tools.image.imageToText.title"] || "Image to Text (OCR)"}
          </h1>
          <p className="text-muted-foreground">
            {t["tools.image.imageToText.description"] ||
              "Extract text from images using OCR technology"}
          </p>
        </div>

        <Card>
          <CardContent className="pt-6 space-y-6">
            {/* Hidden - Auto-select OCR.space first, fallback to Tesseract */}
            {/* Language and Engine selection are now automatic */}

            {/* File Upload */}
            <div className="space-y-2">
              <Label>{t["tools.image.imageToText.labels.uploadImage"] || "Upload Image"}</Label>
              <div className="flex items-center gap-4">
                <div className="relative flex-1">
                  <Input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full justify-start"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <Upload className="mr-2 h-4 w-4" />
                    {file ? file.name : (t["tools.image.imageToText.buttons.selectFile"] || "Select File")}
                  </Button>
                </div>
                {file && (
                  <Button variant="outline" onClick={reset} size="sm">
                    {t["tools.image.imageToText.buttons.clear"] || "Clear"}
                  </Button>
                )}
              </div>
              {file && (
                <p className="text-sm text-muted-foreground">
                  {t["ui.selected"] || "Selected"}: {file.name} ({(file.size / 1024).toFixed(2)} {t["ui.kb"] || "KB"})
                </p>
              )}
            </div>

            {/* Image Preview */}
            {imagePreview && (
              <div className="space-y-2">
                <Label>{t["tools.image.imageToText.labels.imagePreview"] || "Image Preview"}</Label>
                <div className="border rounded-md p-4 bg-muted/30 flex items-center justify-center">
                  <img
                    src={imagePreview}
                    alt={t["tools.image.imageToText.labels.imagePreview"] || "Preview"}
                    className="max-w-full max-h-64 object-contain rounded"
                  />
                </div>
              </div>
            )}

            {/* Process Button */}
            {file && (
              <Button
                onClick={extractText}
                disabled={isProcessing}
                className="w-full"
                size="lg"
              >
                <Upload className="mr-2 h-4 w-4" />
                {isProcessing ? (t["tools.image.imageToText.buttons.processing"] || "Processing...") : (t["tools.image.imageToText.buttons.extract"] || "Extract Text")}
              </Button>
            )}

            {/* Progress */}
            {isProcessing && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{progressStatus}</span>
                  <span className="text-muted-foreground">{Math.round(progress)}%</span>
                </div>
                <Progress value={progress} />
              </div>
            )}

            {/* Extracted Text */}
            {extractedText && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>{t["tools.image.imageToText.labels.extractedText"] || "Extracted Text"}</Label>
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleCopy}
                    >
                      {copied ? (
                        <Check className="h-4 w-4 text-green-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleDownload}
                    >
                      <Download className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                <Textarea
                  value={extractedText}
                  readOnly
                  className="min-h-[300px] font-mono text-sm"
                />
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{extractedText.length} {t["ui.characters"] || "characters"}</span>
                  <span>{extractedText.split(/\s+/).filter(Boolean).length} {t["ui.words"] || "words"}</span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Info Card */}
        <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-3">
              <ImageIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 mt-0.5" />
              <div className="space-y-1">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100">
                  {t["tools.image.imageToText.labels.tips"] || "Tips for Best Results"}
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1 list-disc list-inside">
                  <li>{t["tools.image.imageToText.tips.item1"] || "Use clear, high-resolution images"}</li>
                  <li>{t["tools.image.imageToText.tips.item2"] || "Ensure good contrast between text and background"}</li>
                  <li>{t["tools.image.imageToText.tips.item3"] || "Language is automatically detected"}</li>
                  <li>{t["tools.image.imageToText.tips.item4"] || "Processing may take 10-30 seconds depending on image size"}</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}



