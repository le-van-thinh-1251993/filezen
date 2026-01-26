import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface WatermarkImageOptions {
    file: File;
    watermarkType: 'text' | 'image';
    text?: string;
    watermarkImage?: File;
    position: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
    opacity: number; // 0-1
    scale: number; // 0.1 - 2.0
    color?: string; // Hex color for text
    fontSize?: number; // Base font size
}

export class WatermarkImageProcessor extends BaseProcessor<WatermarkImageOptions, Blob> {
    async process(options: WatermarkImageOptions): Promise<Blob> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Reading image...' });

        const mainImage = await this.loadImage(options.file);

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) throw new Error('Could not get canvas context');

        canvas.width = mainImage.width;
        canvas.height = mainImage.height;

        this.updateProgress({ stage: 'processing', progress: 30, message: 'Drawing base image...' });
        ctx.drawImage(mainImage, 0, 0);

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Adding watermark...' });
        ctx.globalAlpha = options.opacity;

        const padding = Math.min(canvas.width, canvas.height) * 0.05;

        if (options.watermarkType === 'text' && options.text) {
            const fontSize = (options.fontSize || 48) * options.scale;
            ctx.font = `bold ${fontSize}px sans-serif`;
            ctx.fillStyle = options.color || '#ffffff';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';

            // Add shadow for better visibility
            ctx.shadowColor = 'rgba(0,0,0,0.5)';
            ctx.shadowBlur = 4;
            ctx.shadowOffsetX = 2;
            ctx.shadowOffsetY = 2;

            const metrics = ctx.measureText(options.text);
            const textWidth = metrics.width;
            const textHeight = fontSize; // Approximate

            let x = canvas.width / 2;
            let y = canvas.height / 2;

            if (options.position === 'top-left') {
                x = padding + textWidth / 2;
                y = padding + textHeight / 2;
                ctx.textAlign = 'start';
                ctx.textBaseline = 'top';
                x = padding;
                y = padding;
            } else if (options.position === 'top-right') {
                x = canvas.width - padding;
                y = padding;
                ctx.textAlign = 'end';
                ctx.textBaseline = 'top';
            } else if (options.position === 'bottom-left') {
                x = padding;
                y = canvas.height - padding;
                ctx.textAlign = 'start';
                ctx.textBaseline = 'bottom';
            } else if (options.position === 'bottom-right') {
                x = canvas.width - padding;
                y = canvas.height - padding;
                ctx.textAlign = 'end';
                ctx.textBaseline = 'bottom';
            }

            ctx.fillText(options.text, x, y);

        } else if (options.watermarkType === 'image' && options.watermarkImage) {
            const wmImg = await this.loadImage(options.watermarkImage);

            // Calculate size based on scale relative to main image
            const targetWidth = (canvas.width * 0.3) * options.scale; // Base 30% width
            const ratio = wmImg.width / wmImg.height;
            const targetHeight = targetWidth / ratio;

            let x = (canvas.width - targetWidth) / 2;
            let y = (canvas.height - targetHeight) / 2;

            if (options.position === 'top-left') {
                x = padding;
                y = padding;
            } else if (options.position === 'top-right') {
                x = canvas.width - targetWidth - padding;
                y = padding;
            } else if (options.position === 'bottom-left') {
                x = padding;
                y = canvas.height - targetHeight - padding;
            } else if (options.position === 'bottom-right') {
                x = canvas.width - targetWidth - padding;
                y = canvas.height - targetHeight - padding;
            }

            ctx.drawImage(wmImg, x, y, targetWidth, targetHeight);
        }

        this.updateProgress({ stage: 'generating', progress: 90, message: 'Generating output...' });

        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => {
                if (blob) {
                    this.updateProgress({ stage: 'done', progress: 100, message: 'Done!' });
                    resolve(blob);
                } else {
                    reject(new Error('Failed to generate image blob'));
                }
            }, options.file.type, 0.9);
        });
    }

    private loadImage(file: File): Promise<HTMLImageElement> {
        return new Promise(async (resolve, reject) => {
            const url = await readFileAsDataURL(file);
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = reject;
            img.src = url;
        });
    }
}
