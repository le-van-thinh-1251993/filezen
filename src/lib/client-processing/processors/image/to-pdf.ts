import jsPDF from 'jspdf';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface ImageToPDFOptions {
    files: File[];
    pageSize: 'a4' | 'letter' | 'a3';
    orientation: 'portrait' | 'landscape';
    margin: number; // in mm
}

export class ImageToPDFProcessor extends BaseProcessor<ImageToPDFOptions, Blob> {
    async process(options: ImageToPDFOptions): Promise<Blob> {
        const pdf = new jsPDF({
            orientation: options.orientation,
            unit: 'mm',
            format: options.pageSize
        });

        const pageWidth = pdf.internal.pageSize.getWidth();
        const pageHeight = pdf.internal.pageSize.getHeight();
        const margin = options.margin;

        for (let i = 0; i < options.files.length; i++) {
            const file = options.files[i];

            this.checkAborted();

            this.updateProgress({
                stage: 'processing',
                progress: Math.round(((i + 1) / options.files.length) * 90),
                message: `Đang xử lý ảnh ${i + 1}/${options.files.length}`,
                currentFile: file.name,
                totalFiles: options.files.length,
                processedFiles: i
            });

            const dataUrl = await readFileAsDataURL(file);
            const img = await this.loadImage(dataUrl);

            // Calculate dimensions to fit page
            const imgWidth = img.width;
            const imgHeight = img.height;
            const maxWidth = pageWidth - (2 * margin);
            const maxHeight = pageHeight - (2 * margin);

            let width = imgWidth;
            let height = imgHeight;

            if (width > maxWidth) {
                const ratio = maxWidth / width;
                width = maxWidth;
                height = height * ratio;
            }

            if (height > maxHeight) {
                const ratio = maxHeight / height;
                height = maxHeight;
                width = width * ratio;
            }

            // Center image on page
            const x = (pageWidth - width) / 2;
            const y = (pageHeight - height) / 2;

            if (i > 0) {
                pdf.addPage();
            }

            pdf.addImage(dataUrl, 'JPEG', x, y, width, height);
        }

        this.updateProgress({ stage: 'generating', progress: 95, message: 'Đang tạo PDF...' });

        const pdfBlob = pdf.output('blob');

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return pdfBlob;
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
