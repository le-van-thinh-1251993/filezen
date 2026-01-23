export interface ProcessingProgress {
    stage: 'reading' | 'processing' | 'generating' | 'finalizing' | 'done' | 'error';
    progress: number; // 0-100
    message: string;
    currentFile?: string;
    totalFiles?: number;
    processedFiles?: number;
}

export interface ProcessorOptions {
    onProgress?: (progress: ProcessingProgress) => void;
    onError?: (error: Error) => void;
}

export abstract class BaseProcessor<TInput, TOutput> {
    protected options: ProcessorOptions;
    protected abortController: AbortController;

    constructor(options: ProcessorOptions = {}) {
        this.options = options;
        this.abortController = new AbortController();
    }

    protected updateProgress(progress: Partial<ProcessingProgress>) {
        if (this.options.onProgress) {
            this.options.onProgress({
                stage: progress.stage || 'processing',
                progress: progress.progress || 0,
                message: progress.message || '',
                ...progress
            });
        }
    }

    protected handleError(error: Error) {
        if (this.options.onError) {
            this.options.onError(error);
        }
        throw error;
    }

    // Cancel support
    cancel() {
        this.abortController.abort();
        this.updateProgress({
            stage: 'error',
            progress: 0,
            message: 'Đã hủy xử lý'
        });
    }

    protected checkAborted() {
        if (this.abortController.signal.aborted) {
            throw new Error('Processing cancelled');
        }
    }

    abstract process(input: TInput): Promise<TOutput>;
}
