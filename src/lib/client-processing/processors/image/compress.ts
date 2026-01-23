import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface CompressOptions {
    file: File;
    maxSizeMB: number;
    maxWidthOrHeight?: number;
    quality: number; // 0-1
}

export class ImageCompressProcessor extends BaseProcessor<CompressOptions, Blob> {
    async process(options: CompressOptions): Promise<Blob> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc ảnh...' });

        const dataUrl = await readFileAsDataURL(options.file);
        const img = await this.loadImage(dataUrl);

        this.updateProgress({ stage: 'processing', progress: 30, message: 'Đang nén ảnh...' });

        // Calculate dimensions
        let width = img.width;
        let height = img.height;

        if (options.maxWidthOrHeight && (width > options.maxWidthOrHeight || height > options.maxWidthOrHeight)) {
            const scale = options.maxWidthOrHeight / Math.max(width, height);
            width = Math.round(width * scale);
            height = Math.round(height * scale);
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, width, height);

        this.updateProgress({ stage: 'finalizing', progress: 90, message: 'Đang tạo file...' });

        // Attempt to compress
        let quality = options.quality;
        let blob = await this.toBlob(canvas, options.file.type || 'image/jpeg', quality);

        // Simple iterative compression if size is still too large (max 3 attempts)
        const targetSize = options.maxSizeMB * 1024 * 1024;
        let attempts = 0;
        while (blob.size > targetSize && attempts < 3 && quality > 0.1) {
            quality *= 0.8;
            blob = await this.toBlob(canvas, options.file.type || 'image/jpeg', quality);
            attempts++;
        }

        // Cleanup
        canvas.width = 0;
        canvas.height = 0;

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return blob;
    }

    private loadImage(src: string): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = src;
        });
    }

    private toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob> {
        return new Promise((resolve, reject) => {
            canvas.toBlob(
                (blob) => {
                    if (blob) resolve(blob);
                    else reject(new Error('Canvas to Blob failed'));
                },
                type,
                quality
            );
        });
    }
}
