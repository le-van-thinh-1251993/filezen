import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface ResizeOptions {
    file: File;
    width: number;
    height: number;
    maintainAspectRatio: boolean;
    format: 'png' | 'jpeg' | 'webp';
    quality: number; // 0-1
}

export class ImageResizeProcessor extends BaseProcessor<ResizeOptions, Blob> {
    async process(options: ResizeOptions): Promise<Blob> {
        this.updateProgress({ stage: 'reading', progress: 20, message: 'Đang đọc ảnh...' });

        const dataUrl = await readFileAsDataURL(options.file);
        const img = await this.loadImage(dataUrl);

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang resize...' });

        let { width, height } = options;

        if (options.maintainAspectRatio) {
            const aspectRatio = img.width / img.height;
            if (width && !height) {
                height = Math.round(width / aspectRatio);
            } else if (height && !width) {
                width = Math.round(height * aspectRatio);
            }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d')!;
        ctx.drawImage(img, 0, 0, width, height);

        this.updateProgress({ stage: 'generating', progress: 80, message: 'Đang tạo file...' });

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

        // Cleanup
        canvas.width = 0;
        canvas.height = 0;

        // Clear image source to release memory
        img.src = '';
        img.remove();

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return blob;
    }

    private loadImage(src: string): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('Failed to load image'));
            img.src = src;
        });
    }
}
