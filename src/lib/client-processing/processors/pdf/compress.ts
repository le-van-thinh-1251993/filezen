import { PDFDocument } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface CompressPDFOptions {
    file: File;
    level: 'low' | 'medium' | 'high';
}

export class PDFCompressProcessor extends BaseProcessor<CompressPDFOptions, Uint8Array> {
    async process(options: CompressPDFOptions): Promise<Uint8Array> {
        this.updateProgress({ stage: 'reading', progress: 20, message: 'Đang đọc PDF...' });

        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const pdfDoc = await PDFDocument.load(arrayBuffer);

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang nén PDF...' });

        // Basic compression: optimize structure
        const compressOptions = {
            useObjectStreams: true,
            addDefaultPage: false,
            objectsPerTick: 50
        };

        this.updateProgress({ stage: 'generating', progress: 80, message: 'Đang lưu PDF...' });

        const pdfBytes = await pdfDoc.save(compressOptions);

        // Calculate compression ratio
        const originalSize = arrayBuffer.byteLength;
        const compressedSize = pdfBytes.byteLength;
        const ratio = ((1 - compressedSize / originalSize) * 100).toFixed(1);

        this.updateProgress({
            stage: 'done',
            progress: 100,
            message: `Hoàn thành! Giảm ${ratio}%`
        });

        return pdfBytes;
    }
}
