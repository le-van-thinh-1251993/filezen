import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface ConvertOptions {
    file: File;
    format: 'png' | 'jpeg' | 'webp';
    quality: number; // 0-1
}

export class ImageConvertProcessor extends BaseProcessor<ConvertOptions, Blob> {
    async process(options: ConvertOptions): Promise<Blob> {
        this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc ảnh...' });

        const dataUrl = await readFileAsDataURL(options.file);
        const img = await this.loadImage(dataUrl);

        this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi...' });

        const canvas = document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;

        const ctx = canvas.getContext('2d')!;

        // For JPEG, fill white background
        if (options.format === 'jpeg') {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        ctx.drawImage(img, 0, 0);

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
