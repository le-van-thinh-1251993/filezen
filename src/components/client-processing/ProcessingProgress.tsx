'use client';

import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';

interface ProcessingProgressProps {
    stage: 'reading' | 'processing' | 'generating' | 'done' | 'error';
    progress: number;
    message: string;
    currentFile?: string;
    totalFiles?: number;
    processedFiles?: number;
}

export function ProcessingProgress({
    stage,
    progress,
    message,
    currentFile,
    totalFiles,
    processedFiles
}: ProcessingProgressProps) {
    const getIcon = () => {
        switch (stage) {
            case 'done':
                return <CheckCircle2 className="h-5 w-5 text-green-500" />;
            case 'error':
                return <XCircle className="h-5 w-5 text-red-500" />;
            default:
                return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />;
        }
    };

    const getStageText = () => {
        switch (stage) {
            case 'reading': return 'Đọc file...';
            case 'processing': return 'Đang xử lý...';
            case 'generating': return 'Tạo kết quả...';
            case 'done': return 'Hoàn thành!';
            case 'error': return 'Lỗi!';
        }
    };

    return (
        <div className="space-y-4 p-4 border rounded-lg bg-card">
            <div className="flex items-center gap-3">
                {getIcon()}
                <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{getStageText()}</span>
                        <span className="text-sm text-muted-foreground">{progress}%</span>
                    </div>
                    <Progress value={progress} className="h-2" />
                </div>
            </div>

            {message && (
                <p className="text-sm text-muted-foreground">{message}</p>
            )}

            {totalFiles && totalFiles > 1 && (
                <div className="text-sm text-muted-foreground">
                    Đang xử lý: {processedFiles || 0}/{totalFiles} file
                    {currentFile && <span className="block mt-1">File hiện tại: {currentFile}</span>}
                </div>
            )}
        </div>
    );
}
