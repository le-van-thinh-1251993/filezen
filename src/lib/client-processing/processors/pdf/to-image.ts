import * as pdfjsLib from 'pdfjs-dist';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
    pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;
}

export interface PDFToImageOptions {
    file: File;
    format: 'png' | 'jpeg';
    quality: number; // 0-1
    scale: number; // 1 = 72dpi, 2 = 144dpi
    pages: 'all' | number[];
}

export interface PDFToImageResult {
    images: Blob[];
    filenames: string[];
}

export class PDFToImageProcessor extends BaseProcessor<PDFToImageOptions, PDFToImageResult> {
    async process(options: PDFToImageOptions): Promise<PDFToImageResult> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc PDF...' });

        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
        const pdf = await loadingTask.promise;

        const totalPages = pdf.numPages;
        const pagesToProcess = options.pages === 'all'
            ? Array.from({ length: totalPages }, (_, i) => i + 1)
            : options.pages;

        const images: Blob[] = [];
        const filenames: string[] = [];
        const baseName = options.file.name.replace('.pdf', '');

        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d')!;

        for (let i = 0; i < pagesToProcess.length; i++) {
            this.checkAborted();

            const pageNum = pagesToProcess[i];

            this.updateProgress({
                stage: 'processing',
                progress: 10 + Math.round(((i + 1) / pagesToProcess.length) * 80),
                message: `Đang chuyển đổi trang ${pageNum}/${totalPages}...`,
                currentFile: `Page ${pageNum}`,
                totalFiles: pagesToProcess.length,
                processedFiles: i
            });

            const page = await pdf.getPage(pageNum);
            const viewport = page.getViewport({ scale: options.scale });

            // Resize canvas for current page
            canvas.width = viewport.width;
            canvas.height = viewport.height;

            // @ts-expect-error: render method signature mismatch in types
            await page.render({
                canvasContext: context,
                viewport: viewport
            }).promise;

            const blob = await new Promise<Blob>((resolve, reject) => {
                canvas.toBlob(
                    (blob) => {
                        if (blob) resolve(blob);
                        else reject(new Error('Failed to create blob'));
                    },
                    `image/${options.format}`,
                    options.quality
                );
            });

            // Release PDF page resources
            if ('cleanup' in page && typeof (page as any).cleanup === 'function') {
                (page as any).cleanup();
            }

            images.push(blob);
            filenames.push(`${baseName}_page_${pageNum}.${options.format}`);
        }

        // Final cleanup
        canvas.width = 0;
        canvas.height = 0;

        // Destroy PDF document to release memory
        if (pdf) {
            await pdf.destroy();
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return { images, filenames };
    }
}
