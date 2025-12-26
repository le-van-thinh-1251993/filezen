"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { useState, useRef } from "react";
import type { ChangeEvent, DragEvent } from "react";
import { useLanguage } from "@/components/language-context";
import { Upload, Download, Image as ImageIcon, Loader2, Info } from "lucide-react";
import { toast } from "sonner";

export default function RemoveBackgroundPage() {
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressStatus, setProgressStatus] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { t } = useLanguage();

  // Don't check API config on mount - let it work naturally
  // setApiConfigured will be set when user tries to use the tool

  const handleFileSelect = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (!selectedFile.type.startsWith("image/")) {
        toast.error(t["tools.image.removeBackground.messages.selectImage"] || "Please select an image file");
        return;
      }
      setFile(selectedFile);
      setResultImage(null);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(selectedFile);
    }
  };

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type.startsWith("image/")) {
      setFile(droppedFile);
      setResultImage(null);
      
      const reader = new FileReader();
      reader.onload = (e) => {
        setImagePreview(e.target?.result as string);
      };
      reader.readAsDataURL(droppedFile);
    }
  };

  /**
   * Check if we're in a browser environment
   */
  const isBrowser = (): boolean => {
    return typeof window !== 'undefined' && 
           typeof document !== 'undefined' && 
           typeof URL !== 'undefined' &&
           typeof Image !== 'undefined' &&
           typeof HTMLCanvasElement !== 'undefined';
  };

  /**
   * Remove background using client-side Transformers.js
   * DISABLED: @xenova/transformers has compatibility issues with Next.js 16 Turbopack
   * The library's internal isEmpty function calls Object.keys() on undefined/null values
   * This causes TypeError that we cannot fix from our code
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const removeBackgroundClientSide = async (imageFile: File): Promise<string> => {
    // Client-side processing is disabled due to library compatibility issues
    // @xenova/transformers has internal errors with Next.js 16 Turbopack
    // The library's isEmpty function calls Object.keys() on undefined/null values
    throw new Error("Client-side AI processing is not available. Please configure Replicate API or Remove.bg API.");
    
    /* DISABLED CODE - Keep for reference
    // Check if we're in browser with all required APIs
    if (!isBrowser()) {
      throw new Error("Client-side processing only available in browser");
    }

    setProgressStatus(t["tools.image.removeBackground.status.loadingModel"] || "Loading AI model (first time only)...");
    setProgress(10);

    try {
      // Dynamic import to avoid SSR issues - only load when needed
      let transformersModule;
      try {
        transformersModule = await import("@xenova/transformers");
      } catch (importError: any) {
        console.error('Failed to import @xenova/transformers:', importError);
        throw new Error("Client-side AI processing is not available. Please configure Replicate API or Remove.bg API.");
      }

      if (!transformersModule || !transformersModule.pipeline) {
        throw new Error("Transformers.js module is not properly loaded");
      }

      const { pipeline, env } = transformersModule;
      
      // Configure transformers safely
      if (env && typeof env === 'object') {
        (env as any).allowLocalModels = false;
        (env as any).allowRemoteModels = true;
      }

      // Load model (cached after first load)
      const segmenter = await pipeline(
        "image-segmentation",
        "Xenova/u2net", // Lightweight model for background removal
        { 
          progress_callback: (progress: any) => {
            if (progress && typeof progress === 'object' && progress.status === "progress" && progress.loaded && progress.total) {
              const percent = Math.round((progress.loaded / progress.total) * 100);
              setProgress(10 + Math.round(percent * 0.3)); // 10-40% for loading
            }
          }
        }
      );

      setProgressStatus(t["tools.image.removeBackground.status.processing"] || "Processing image...");
      setProgress(40);

      // Read image as base64/data URL
      const imageUrl = URL.createObjectURL(imageFile);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = imageUrl;

      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      // Convert to data URL for transformers.js
      const tempCanvas = document.createElement('canvas');
      tempCanvas.width = img.width;
      tempCanvas.height = img.height;
      const tempCtx = tempCanvas.getContext('2d')!;
      tempCtx.drawImage(img, 0, 0);
      const imageDataUrl = tempCanvas.toDataURL('image/png');

      // Process image (use data URL string)
      setProgress(50);
      const output = await segmenter(imageDataUrl);

      setProgress(70);

      // Create canvas to extract result
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;

      // Draw original image
      ctx.drawImage(img, 0, 0);

      // Apply mask (remove background)
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      // Use the mask from segmentation
      if (output && Array.isArray(output) && output.length > 0) {
        const segmentation = output[0];
        const mask = segmentation?.mask;
        
        // Convert RawImage mask to canvas if needed
        if (mask && typeof mask === 'object' && 'data' in mask) {
          // mask is RawImage - extract pixel data
          const maskWidth = (mask as any).width || canvas.width;
          const maskHeight = (mask as any).height || canvas.height;
          const maskData = (mask as any).data; // Uint8Array or similar

          // Apply mask to image (set alpha to 0 for background)
          const scaleX = maskWidth / canvas.width;
          const scaleY = maskHeight / canvas.height;

          for (let y = 0; y < canvas.height; y++) {
            for (let x = 0; x < canvas.width; x++) {
              const idx = (y * canvas.width + x) * 4;
              const maskX = Math.floor(x * scaleX);
              const maskY = Math.floor(y * scaleY);
              const maskIdx = maskY * maskWidth + maskX;
              
              // Get mask value (assuming grayscale, use first channel)
              const maskValue = maskData?.[maskIdx] || 0;
              
              if (maskValue < 128) {
                data[idx + 3] = 0; // Set alpha to 0 (transparent)
              }
            }
          }
        } else if (typeof mask === 'string') {
          // mask is a data URL or image URL
          const maskImg = new Image();
          maskImg.src = mask;
          await new Promise((resolve) => {
            maskImg.onload = () => {
              const maskCanvas = document.createElement('canvas');
              maskCanvas.width = maskImg.width;
              maskCanvas.height = maskImg.height;
              const maskCtx = maskCanvas.getContext('2d')!;
              maskCtx.drawImage(maskImg, 0, 0);
              
              const maskImageData = maskCtx.getImageData(0, 0, maskCanvas.width, maskCanvas.height);
              const maskData = maskImageData.data;
              
              const scaleX = maskCanvas.width / canvas.width;
              const scaleY = maskCanvas.height / canvas.height;

              for (let y = 0; y < canvas.height; y++) {
                for (let x = 0; x < canvas.width; x++) {
                  const idx = (y * canvas.width + x) * 4;
                  const maskX = Math.floor(x * scaleX);
                  const maskY = Math.floor(y * scaleY);
                  const maskIdx = (maskY * maskCanvas.width + maskX) * 4;
                  const maskValue = maskData[maskIdx] || 0;
                  
                  if (maskValue < 128) {
                    data[idx + 3] = 0;
                  }
                }
              }
              resolve(null);
            };
          });
        }
      }

      ctx.putImageData(imageData, 0, 0);
      URL.revokeObjectURL(imageUrl);

      setProgress(90);

      // Convert to data URL
      const resultDataUrl = canvas.toDataURL('image/png');
      setProgress(100);

      return resultDataUrl;
    } catch (error: any) {
      console.error('Transformers.js error:', error);
      
      // Clean up any resources (only if in browser)
      if (isBrowser() && imageFile) {
        try {
          const imageUrl = URL.createObjectURL(imageFile);
          URL.revokeObjectURL(imageUrl);
        } catch {
          // Ignore cleanup errors
        }
      }
      
      // Provide more specific error messages
      if (error?.message?.includes("Cannot find module") || error?.message?.includes("Module not found")) {
        throw new Error("AI processing module is not available. Please configure Replicate API or Remove.bg API in your environment.");
      }
      
      throw new Error(error?.message || "AI processing failed. Please try again or use a different image.");
    }
    */ // END DISABLED CODE
  };

  const removeBackground = async () => {
    if (!file) {
      toast.error(t["tools.image.removeBackground.messages.selectFirst"] || "Please select an image first");
      return;
    }

    setIsProcessing(true);
    setProgress(0);
    setResultImage(null);
    setProgressStatus("");

    let progressInterval: NodeJS.Timeout | null = null;

    try {
      // Try API first (Replicate)
      setProgress(5);
      setProgressStatus(t["tools.image.removeBackground.status.tryingAPI"] || "Connecting to AI service...");

      const formData = new FormData();
      formData.append('file', file);

      // Real-time progress: simulate gradual increase while waiting
      // Replicate API can take 10-120 seconds, so we estimate longer
      const startTime = Date.now();
      const estimatedTime = 120000; // 120 seconds estimate (max for Replicate API)
      progressInterval = setInterval(() => {
        const elapsed = Date.now() - startTime;
        // Progress from 5% to 95% over estimated time (120 seconds)
        // If it takes longer, continue slowly increasing to 99% to show it's still working
        let estimatedProgress: number;
        if (elapsed <= estimatedTime) {
          // Normal progress: 5% to 95% over 120 seconds
          estimatedProgress = 5 + (elapsed / estimatedTime) * 90;
        } else {
          // After 120 seconds, slowly increase from 95% to 99%
          const extraTime = elapsed - estimatedTime;
          const extraProgress = Math.min(extraTime / 60000, 1) * 4; // Max 4% more over 60 seconds
          estimatedProgress = 95 + extraProgress;
        }
        setProgress(Math.min(Math.floor(estimatedProgress), 99)); // Cap at 99% until API returns
      }, 1000); // Update every 1 second

      console.log('[Remove Background] Sending request to API...');
      const response = await fetch('/api/image/remove-background', {
        method: 'POST',
        body: formData,
      });

      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      
      // Update progress to 99% while parsing response
      setProgress(99);
      setProgressStatus(t["tools.image.removeBackground.status.processing"] || "Processing result...");

      console.log('[Remove Background] API response status:', response.status);
      
      // Parse response with error handling
      let data: any;
      try {
        const responseText = await response.text();
        console.log('[Remove Background] API response text (first 500 chars):', responseText.substring(0, 500));
        data = JSON.parse(responseText);
      } catch (parseError) {
        console.error('[Remove Background] Failed to parse response:', parseError);
        throw new Error("Invalid response from server. Please try again.");
      }
      
      console.log('[Remove Background] API response data:', { success: data.success, hasImage: !!data.image, error: data.error });

      // If API succeeded
      if (data.success && data.image) {
        // Ensure progress reaches 100%
        setProgress(100);
        setProgressStatus(t["tools.image.removeBackground.status.complete"] || "Complete!");
        setResultImage(data.image);
        setIsProcessing(false);
        toast.success(t["tools.image.removeBackground.messages.success"] || "Background removed successfully!");
        return;
      }
      
      // If API succeeded but image format is different (e.g., downloadUrl)
      if (data.success && (data.downloadUrl || data.resultUrl)) {
        const imageUrl = data.downloadUrl || data.resultUrl;
        setProgress(100);
        setProgressStatus(t["tools.image.removeBackground.status.complete"] || "Complete!");
        setResultImage(imageUrl);
        setIsProcessing(false);
        toast.success(t["tools.image.removeBackground.messages.success"] || "Background removed successfully!");
        return;
      }

      // If API failed but suggests client-side fallback (and client-side is actually available)
      // DISABLED: @xenova/transformers has compatibility issues with Next.js 16 Turbopack
      // Only use API processing for now
      if (false && data.useClientSide && isBrowser() && file) {
        try {
          toast.info(t["tools.image.removeBackground.messages.switchingToClient"] || "Switching to local processing (this may take longer)...");
          setProgress(10);
          
          // Use client-side processing
          const result = await removeBackgroundClientSide(file!);
          setProgress(100);
          setProgressStatus(t["tools.image.removeBackground.status.complete"] || "Complete!");
          setResultImage(result);
          toast.success(t["tools.image.removeBackground.messages.success"] || "Background removed successfully!");
          return;
        } catch (clientError: any) {
          console.error('Client-side processing failed:', clientError);
          // Don't fall through - show the client-side error instead
          throw new Error(clientError?.message || "Client-side processing failed. Please configure API keys.");
        }
      }

      // If API failed without fallback option
      // Don't throw error, just show user-friendly message
      const errorMessage = data.error || "Failed to remove background";
      console.error('[Remove Background] API failed:', errorMessage);
      console.error('[Remove Background] Full response data:', data);
      
      // Make error message more user-friendly (hide technical details)
      let userFriendlyMessage = errorMessage;
      
      if (errorMessage.includes("not configured") || 
          errorMessage.includes("API service is not configured") ||
          errorMessage.includes("Replicate API not configured") ||
          errorMessage.includes("Remove.bg API not configured")) {
        userFriendlyMessage = "Background removal service is not configured. Please configure Replicate API or Remove.bg API.";
      } else if (errorMessage.includes("timeout") || errorMessage.includes("took too long")) {
        userFriendlyMessage = "Processing took too long. Please try again with a smaller image.";
      } else if (errorMessage.includes("REPLICATE_API_TOKEN") || errorMessage.includes("environment variable")) {
        userFriendlyMessage = "Background removal service is currently unavailable. Please try again later.";
      }
      
      toast.error(userFriendlyMessage);
      setProgress(0);
      setProgressStatus("");
      setIsProcessing(false);
      return;
    } catch (error: any) {
      // Clear interval if still running
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      console.error('Remove background error:', error);
      
      // DISABLED: Client-side processing has compatibility issues with Next.js 16 Turbopack
      // Only use API processing - do not fallback to client-side
      // If API error, try client-side as last resort (only in browser)
      // Only try if error is not about missing configuration
      if (false && error.message && 
        !error.message.includes("select") && 
        !error.message.includes("not configured") &&
        !error.message.includes("API key") &&
        isBrowser() &&
        file
      ) {
        try {
          toast.info(t["tools.image.removeBackground.messages.tryingLocal"] || "Using local AI processing (please wait)...");
          setProgress(10);
          const result = await removeBackgroundClientSide(file!);
          setProgress(100);
          setProgressStatus(t["tools.image.removeBackground.status.complete"] || "Complete!");
          setResultImage(result);
          toast.success(t["tools.image.removeBackground.messages.success"] || "Background removed successfully!");
          return;
        } catch (clientError: any) {
          console.error('Client-side processing error:', clientError);
          // Show the more specific error message
          if (clientError?.message?.includes("not available") || clientError?.message?.includes("not properly loaded")) {
            throw new Error("Both API and client-side processing are unavailable. Please configure Replicate API or Remove.bg API.");
          }
          // Otherwise show original API error
        }
      }

      // Show user-friendly error message (hide technical details)
      const errorMessage = error?.message || t["tools.image.removeBackground.messages.error"] || "Failed to remove background";
      const userFriendlyMessage = errorMessage.includes("REPLICATE_API_TOKEN") || errorMessage.includes("not configured") || errorMessage.includes("environment variable")
        ? "Background removal service is currently unavailable. Please try again later."
        : errorMessage;
      toast.error(userFriendlyMessage);
      setProgress(0);
    } finally {
      // Clear interval if still running
      if (progressInterval) {
        clearInterval(progressInterval);
        progressInterval = null;
      }
      // Only reset progress if there's no result image (i.e., processing failed)
      if (!resultImage) {
        setIsProcessing(false);
        setProgressStatus("");
      }
      // Don't reset progress to 0 if we have a result - keep it at 100% to show success
    }
  };

  const handleDownload = () => {
    if (!resultImage) return;
    
    // Check browser environment
    if (!isBrowser()) {
      toast.error("Download is only available in browser");
      return;
    }
    
    const link = document.createElement('a');
    link.href = resultImage;
    link.download = file ? `no-background-${file.name.replace(/\.[^/.]+$/, "")}.png` : "no-background.png";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success(t["tools.image.removeBackground.messages.downloaded"] || "Image downloaded!");
  };

  const reset = () => {
    setFile(null);
    setImagePreview(null);
    setResultImage(null);
    setProgress(0);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">
          {t["tools.image.removeBackground.title"] || "Remove Background"}
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          {t["tools.image.removeBackground.description"] || "Remove background from images using AI technology."}
        </p>
      </div>

      {/* Notice */}
      <Card className="mb-4 border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950">
        <CardContent className="pt-6">
          <p className="text-sm text-blue-800 dark:text-blue-200 flex items-start gap-2">
            <Info className="h-4 w-4 mt-0.5 flex-shrink-0" />
            <span>{t["tools.image.removeBackground.notice.processingTime"] || "Note: Background removal may take 10-60 seconds depending on image size and processing method. Please be patient."}</span>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t["tools.image.removeBackground.labels.uploadImage"] || "Upload Image"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* File Input */}
          <div className="space-y-2">
            <Label htmlFor="image-upload">
              {t["tools.image.removeBackground.labels.selectFile"] || "Select Image File"}
            </Label>
            <div
              onDrop={handleDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center hover:border-gray-400 dark:hover:border-gray-600 transition-colors cursor-pointer"
            >
              <Input
                id="image-upload"
                type="file"
                accept="image/jpeg,image/jpg,image/png,image/webp"
                onChange={handleFileSelect}
                ref={fileInputRef}
                className="hidden"
              />
              <label htmlFor="image-upload" className="cursor-pointer">
                <Upload className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {t["tools.image.removeBackground.labels.dragDrop"] || "Click to upload or drag and drop"}
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                  {t["tools.image.removeBackground.labels.supportedFormats"] || "JPG, PNG, WebP (max 5MB)"}
                </p>
              </label>
            </div>
          </div>

          {/* Preview */}
          {imagePreview && (
            <div className="space-y-2">
              <Label>{t["tools.image.removeBackground.labels.imagePreview"] || "Original Image"}</Label>
              <div className="relative rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full h-auto max-h-96 object-contain"
                />
              </div>
            </div>
          )}

          {/* Progress */}
          {isProcessing && (
            <div className="space-y-2">
              <Label>
                {progressStatus || t["tools.image.removeBackground.status.processing"] || "Processing..."}
              </Label>
              <Progress value={progress} className="w-full" />
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                {progress}%
              </p>
            </div>
          )}

          {/* Result */}
          {resultImage && (
            <div className="space-y-2">
              <Label>{t["tools.image.removeBackground.labels.result"] || "Result (No Background)"}</Label>
              <div className="relative rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-800">
                <img
                  src={resultImage}
                  alt="Result"
                  className="w-full h-auto max-h-96 object-contain"
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex gap-2">
            <Button
              onClick={removeBackground}
              disabled={!file || isProcessing}
              className="flex-1"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  {t["tools.image.removeBackground.buttons.processing"] || "Processing..."}
                </>
              ) : (
                <>
                  <ImageIcon className="h-4 w-4 mr-2" />
                  {t["tools.image.removeBackground.buttons.remove"] || "Remove Background"}
                </>
              )}
            </Button>
            {resultImage && (
              <Button
                onClick={handleDownload}
                variant="outline"
                className="flex-1"
              >
                <Download className="h-4 w-4 mr-2" />
                {t["tools.image.removeBackground.buttons.download"] || "Download"}
              </Button>
            )}
            <Button
              onClick={reset}
              variant="outline"
              disabled={isProcessing}
            >
              {t["tools.image.removeBackground.buttons.clear"] || "Clear"}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tips */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle>{t["tools.image.removeBackground.labels.tips"] || "Tips for Best Results"}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="list-disc list-inside space-y-2 text-sm text-gray-600 dark:text-gray-400">
            <li>{t["tools.image.removeBackground.tips.contrast"] || "Use images with good contrast between subject and background"}</li>
            <li>{t["tools.image.removeBackground.tips.resolution"] || "Higher resolution images produce better results"}</li>
            <li>{t["tools.image.removeBackground.tips.format"] || "PNG format is recommended for best quality"}</li>
            <li>{t["tools.image.removeBackground.tips.size"] || "Keep file size under 5MB for faster processing"}</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

