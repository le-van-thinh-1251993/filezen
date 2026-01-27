"use client";

import { FileUploader, FileWithId } from "@/components/ui/file-uploader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Download } from "lucide-react";
import React, { useState } from "react";
import { ProcessingProgress } from "@/components/client-processing/ProcessingProgress";
import { useLanguage } from "@/components/language-context";
import { useUsageLimit } from "@/hooks/use-usage-limit";
import { LimitReachedModal } from "@/components/limit-reached-modal";
import { UsageIndicator } from "@/components/usage-indicator";
import { usePathname } from "next/navigation";

interface ClientToolLayoutProps {
    title: string;
    description: string;
    accept?: Record<string, string[]>;
    multiple?: boolean;
    submitButtonText?: string;
    submitButtonIcon?: React.ElementType;
    processor: any; // The processor class instance
    processOptions?: any; // Additional options to pass to process()
    children?: React.ReactNode;
    downloadFilename?: string;
}

export function ClientToolLayout({
    title,
    description,
    accept = {},
    multiple = false,
    submitButtonText = "Process",
    submitButtonIcon,
    processor,
    processOptions = {},
    children,
    downloadFilename = "processed-file"
}: ClientToolLayoutProps) {
    const { t } = useLanguage();
    const pathname = usePathname();
    const toolId = pathname?.split('/').pop() || 'unknown-tool';
    const { count, limit, role, incrementUsage, checkLimit, isLoading: isUsageLoading } = useUsageLimit({ toolId });
    const [showLimitModal, setShowLimitModal] = useState(false);

    const [files, setFiles] = useState<FileWithId[]>([]);
    const [selectedFiles, setSelectedFiles] = useState<Set<FileWithId>>(new Set());
    const [progress, setProgress] = useState<any>(null);
    const [processing, setProcessing] = useState(false);
    const [result, setResult] = useState<any>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async () => {
        if (files.length === 0) return;

        // Check limits before processing
        if (!checkLimit()) {
            setShowLimitModal(true);
            return;
        }

        setProcessing(true);
        setError(null);
        setResult(null);

        try {
            // Configure processor callbacks
            processor.options.onProgress = setProgress;

            const filesToProcess = files.map(f => f.file);
            const input = multiple ? { files: filesToProcess, ...processOptions } : { file: filesToProcess[0], ...processOptions };

            const output = await processor.process(input);

            // Increment usage on success
            console.log('[handleSubmit] Processing successful, incrementing usage...');
            const incremented = await incrementUsage();
            console.log('[handleSubmit] Increment result:', incremented);
            if (incremented) {
                setResult(output);
            } else {
                // Should rarely happen if checkLimit passed, but handle race conditions
                // If failed to increment (API error), do we block result? 
                // Plan says "Call increment() when onSuccess". 
                // If increment fails but process succeeded, we should probably still show result but warn.
                // For now, let's allow it.
                setResult(output);
            }

        } catch (err: any) {
            if (err.message === 'Processing cancelled') {
                setError("Operation cancelled");
            } else {
                setError(err.message || "An error occurred during processing");
            }
        } finally {
            setProcessing(false);
        }
    };

    const handleDownload = async () => {
        // ... (existing download logic unchanged) ...
        if (!result) return;

        // Determine if result is Blob, Uint8Array, or object
        let blob: Blob;
        let extension = "";

        if (result instanceof Blob) {
            blob = result;
            // Try to guess extension from mime type
            if (blob.type.includes('pdf')) extension = '.pdf';
            else if (blob.type.includes('image/png')) extension = '.png';
            else if (blob.type.includes('image/jpeg')) extension = '.jpg';
            else if (blob.type.includes('zip')) extension = '.zip';
        } else if (result instanceof Uint8Array) {
            // Assume PDF for now as most Uint8Array returns are PDF, but ideally should be configurable
            blob = new Blob([result as any], { type: 'application/pdf' });
            extension = '.pdf';
        } else if ((result as any).images && Array.isArray((result as any).images) && (result as any).filenames) {
            // Handle multi-file output (like PDF to Image) - Zip them
            try {
                const JSZip = (await import('jszip')).default;
                const zip = new JSZip();
                const images = (result as any).images as Blob[];
                const filenames = (result as any).filenames as string[];

                images.forEach((img, i) => {
                    zip.file(filenames[i] || `image_${i}.png`, img);
                });

                blob = await zip.generateAsync({ type: 'blob' });
                extension = '.zip';
            } catch (error) {
                console.error("Error creating zip:", error);
                alert("Failed to create zip file.");
                return;
            }
        } else if ((result as any).pdfs && Array.isArray((result as any).pdfs) && (result as any).filenames) {
            // Handle PDF Split
            try {
                const JSZip = (await import('jszip')).default;
                const zip = new JSZip();
                const pdfs = (result as any).pdfs as Uint8Array[];
                const filenames = (result as any).filenames as string[];

                pdfs.forEach((pdfBytes, i) => {
                    zip.file(filenames[i] || `document_${i}.pdf`, pdfBytes);
                });

                blob = await zip.generateAsync({ type: 'blob' });
                extension = '.zip';
            } catch (error) {
                console.error("Error creating zip:", error);
                alert("Failed to create zip file.");
                return;
            }
        } else if (typeof result === 'string') {
            if (result.trim().toLowerCase().startsWith('<html') || result.trim().toLowerCase().startsWith('<!doctype html')) {
                blob = new Blob([result], { type: 'text/html' });
                extension = '.html';
            } else {
                blob = new Blob([result], { type: 'text/plain' });
                extension = '.txt';
            }
        } else {
            // Fallback for objects
            blob = new Blob([JSON.stringify(result, null, 2)], { type: 'application/json' });
            extension = '.json';
        }

        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = (downloadFilename || "download") + extension;
        document.body.appendChild(a);
        a.click();

        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);
    };

    const handleCancel = () => {
        processor.cancel();
    };

    return (
        <div className="container mx-auto px-4 py-12 max-w-3xl">
            <LimitReachedModal
                isOpen={showLimitModal}
                onClose={() => setShowLimitModal(false)}
                role={role}
            />

            <div className="text-center mb-10 space-y-2 flex flex-col items-center">
                <h1 className="text-4xl font-black tracking-tight text-foreground">{title}</h1>
                <p className="text-lg text-muted-foreground">{description}</p>
                {!isUsageLoading && role !== 'admin' && (
                    <div className="mt-4 w-full flex justify-center">
                        <UsageIndicator count={count} limit={limit} role={role} />
                    </div>
                )}
            </div>

            <Card className="border shadow-lg overflow-hidden">
                <CardContent className="p-8">
                    <div className="space-y-8">
                        <div className="bg-muted/30 p-2 rounded-xl border border-dashed border-border hover:bg-muted/50 transition-colors">
                            <FileUploader
                                name="files"
                                files={files}
                                setFiles={setFiles}
                                selectedFiles={selectedFiles}
                                setSelectedFiles={setSelectedFiles}
                                multiple={multiple}
                                accept={accept}
                            />
                        </div>

                        {children}

                        {processing && progress && (
                            <div className="space-y-4">
                                <ProcessingProgress {...progress} />
                                <Button onClick={handleCancel} variant="destructive" className="w-full">
                                    {t['common.cancel'] || 'Cancel'}
                                </Button>
                            </div>
                        )}

                        {error && (
                            <div className="p-4 bg-red-50 text-red-600 rounded-md">
                                Error: {error}
                            </div>
                        )}

                        {!processing && !result && files.length > 0 && (
                            <Button onClick={handleSubmit} className="w-full h-12 text-lg font-medium bg-blue-600 hover:bg-blue-700 text-white transition-all shadow-md active:scale-[0.98]">
                                {submitButtonIcon && React.createElement(submitButtonIcon, { className: "mr-2 h-5 w-5" })}
                                {submitButtonText}
                            </Button>
                        )}

                        {result && (
                            <div className="mt-8 p-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl text-center animate-in fade-in zoom-in duration-300">
                                <h3 className="text-xl font-bold text-green-800 dark:text-green-400 mb-2">Success!</h3>
                                <p className="text-green-700 dark:text-green-300 mb-6">Your file has been processed successfully.</p>
                                <Button
                                    size="lg"
                                    className="h-14 px-8 text-lg shadow-xl bg-green-600 hover:bg-green-700 text-white w-full sm:w-auto"
                                    onClick={handleDownload}
                                >
                                    <Download className="mr-2 h-6 w-6" /> Download Now
                                </Button>
                                <Button variant="ghost" className="mt-4 block mx-auto text-sm" onClick={() => {
                                    setResult(null);
                                    setFiles([]);
                                    setProgress(null);
                                }}>
                                    Process Another File
                                </Button>
                            </div>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
