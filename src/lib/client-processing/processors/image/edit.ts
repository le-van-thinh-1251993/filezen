import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface ImageEditOptions {
    file: File;
    operations: ImageOperation[];
    format?: 'png' | 'jpeg' | 'webp';
    quality?: number;
}

export type ImageOperation =
    | { type: 'rotate'; angle: 90 | 180 | 270 }
    | { type: 'flip'; direction: 'horizontal' | 'vertical' }
    | { type: 'brightness'; value: number } // -100 to 100
    | { type: 'contrast'; value: number } // -100 to 100
    | { type: 'saturation'; value: number } // -100 to 100
    | { type: 'grayscale' }
    | { type: 'sepia' }
    | { type: 'blur'; radius: number }; // 0-10

export class ImageEditProcessor extends BaseProcessor<ImageEditOptions, Blob> {
    async process(options: ImageEditOptions): Promise<Blob> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc ảnh...' });

        const dataUrl = await readFileAsDataURL(options.file);
        const img = await this.loadImage(dataUrl);

        this.updateProgress({ stage: 'processing', progress: 30, message: 'Đang xử lý ảnh...' });

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        // Calculate final dimensions after rotations
        let finalWidth = img.width;
        let finalHeight = img.height;

        for (const op of options.operations) {
            if (op.type === 'rotate' && (op.angle === 90 || op.angle === 270)) {
                [finalWidth, finalHeight] = [finalHeight, finalWidth];
            }
        }

        canvas.width = finalWidth;
        canvas.height = finalHeight;

        // Apply transformations
        ctx.save();

        let currentWidth = img.width;
        let currentHeight = img.height;

        for (let i = 0; i < options.operations.length; i++) {
            this.checkAborted();

            const op = options.operations[i];
            const progress = 30 + Math.round(((i + 1) / options.operations.length) * 60);
            this.updateProgress({
                stage: 'processing',
                progress,
                message: `Đang áp dụng hiệu ứng ${i + 1}/${options.operations.length}...`
            });

            switch (op.type) {
                case 'rotate':
                    this.applyRotation(ctx, op.angle, currentWidth, currentHeight);
                    if (op.angle === 90 || op.angle === 270) {
                        [currentWidth, currentHeight] = [currentHeight, currentWidth];
                    }
                    break;
                case 'flip':
                    this.applyFlip(ctx, op.direction, currentWidth, currentHeight);
                    break;
                case 'brightness':
                case 'contrast':
                case 'saturation':
                case 'grayscale':
                case 'sepia':
                case 'blur':
                    // Filters will be applied after drawing
                    break;
            }
        }

        // Draw image
        ctx.drawImage(img, 0, 0);

        // Apply filters
        const filters = options.operations.filter(op =>
            ['brightness', 'contrast', 'saturation', 'grayscale', 'sepia', 'blur'].includes(op.type)
        );

        if (filters.length > 0) {
            ctx.filter = this.buildFilterString(filters);
            const tempCanvas = document.createElement('canvas');
            tempCanvas.width = canvas.width;
            tempCanvas.height = canvas.height;
            const tempCtx = tempCanvas.getContext('2d')!;
            tempCtx.drawImage(canvas, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(tempCanvas, 0, 0);
            tempCanvas.width = 0;
            tempCanvas.height = 0;
        }

        ctx.restore();

        this.updateProgress({ stage: 'finalizing', progress: 95, message: 'Đang hoàn thiện...' });

        const format = options.format || 'png';
        const quality = options.quality || 0.92;

        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                (blob) => {
                    if (blob) resolve(blob);
                    else reject(new Error('Failed to create blob'));
                },
                `image/${format}`,
                quality
            );
        });

        // Cleanup
        canvas.width = 0;
        canvas.height = 0;

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return blob;
    }

    private loadImage(dataUrl: string): Promise<HTMLImageElement> {
        return new Promise((resolve, reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = dataUrl;
        });
    }

    private applyRotation(ctx: CanvasRenderingContext2D, angle: number, width: number, height: number) {
        switch (angle) {
            case 90:
                ctx.translate(height, 0);
                ctx.rotate(Math.PI / 2);
                break;
            case 180:
                ctx.translate(width, height);
                ctx.rotate(Math.PI);
                break;
            case 270:
                ctx.translate(0, width);
                ctx.rotate(-Math.PI / 2);
                break;
        }
    }

    private applyFlip(ctx: CanvasRenderingContext2D, direction: 'horizontal' | 'vertical', width: number, height: number) {
        if (direction === 'horizontal') {
            ctx.translate(width, 0);
            ctx.scale(-1, 1);
        } else {
            ctx.translate(0, height);
            ctx.scale(1, -1);
        }
    }

    private buildFilterString(filters: ImageOperation[]): string {
        const filterParts: string[] = [];

        for (const filter of filters) {
            switch (filter.type) {
                case 'brightness':
                    // Map -100..100 to 0..2 (1 = no change)
                    filterParts.push(`brightness(${1 + filter.value / 100})`);
                    break;
                case 'contrast':
                    // Map -100..100 to 0..2 (1 = no change)
                    filterParts.push(`contrast(${1 + filter.value / 100})`);
                    break;
                case 'saturation':
                    // Map -100..100 to 0..2 (1 = no change)
                    filterParts.push(`saturate(${1 + filter.value / 100})`);
                    break;
                case 'grayscale':
                    filterParts.push('grayscale(100%)');
                    break;
                case 'sepia':
                    filterParts.push('sepia(100%)');
                    break;
                case 'blur':
                    filterParts.push(`blur(${filter.radius}px)`);
                    break;
            }
        }

        return filterParts.join(' ');
    }
}
