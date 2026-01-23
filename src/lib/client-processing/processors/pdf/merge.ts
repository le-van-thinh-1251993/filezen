import { PDFDocument } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface MergePDFOptions {
    files: File[];
}

export class PDFMergeProcessor extends BaseProcessor<MergePDFOptions, Uint8Array> {
    async process(options: MergePDFOptions): Promise<Uint8Array> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang khởi tạo...' });

        const mergedPdf = await PDFDocument.create();

        for (let i = 0; i < options.files.length; i++) {
            this.checkAborted();

            const file = options.files[i];

            this.updateProgress({
                stage: 'processing',
                progress: 10 + Math.round(((i + 1) / options.files.length) * 70),
                message: `Đang gộp file ${i + 1}/${options.files.length}`,
                currentFile: file.name,
                totalFiles: options.files.length,
                processedFiles: i
            });

            try {
                const arrayBuffer = await readFileAsArrayBuffer(file);
                const pdf = await PDFDocument.load(arrayBuffer);
                const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());

                copiedPages.forEach((page) => {
                    mergedPdf.addPage(page);
                });
            } catch (error) {
                throw new Error(`Failed to process ${file.name}: ${error}`);
            }
        }

        this.updateProgress({ stage: 'generating', progress: 90, message: 'Đang tạo PDF...' });

        const pdfBytes = await mergedPdf.save();

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return pdfBytes;
    }
}
