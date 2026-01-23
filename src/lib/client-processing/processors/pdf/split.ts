import { PDFDocument } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface SplitPDFOptions {
    file: File;
    mode: 'pages' | 'ranges';
    pages?: number[]; // [1, 3, 5]
    ranges?: Array<{ start: number; end: number }>; // [{ start: 1, end: 3 }]
}

export interface SplitPDFResult {
    pdfs: Uint8Array[];
    filenames: string[];
}

export class PDFSplitProcessor extends BaseProcessor<SplitPDFOptions, SplitPDFResult> {
    async process(options: SplitPDFOptions): Promise<SplitPDFResult> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc PDF...' });

        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const sourcePdf = await PDFDocument.load(arrayBuffer);
        const totalPages = sourcePdf.getPageCount();

        const pdfs: Uint8Array[] = [];
        const filenames: string[] = [];
        const baseName = options.file.name.replace('.pdf', '');

        if (options.mode === 'pages' && options.pages) {
            for (let i = 0; i < options.pages.length; i++) {
                this.checkAborted();

                const pageNum = options.pages[i];

                this.updateProgress({
                    stage: 'processing',
                    progress: 10 + Math.round(((i + 1) / options.pages.length) * 70),
                    message: `Đang tách trang ${pageNum}...`
                });

                if (pageNum < 1 || pageNum > totalPages) {
                    throw new Error(`Page ${pageNum} out of range (1-${totalPages})`);
                }

                const newPdf = await PDFDocument.create();
                const [copiedPage] = await newPdf.copyPages(sourcePdf, [pageNum - 1]);
                newPdf.addPage(copiedPage);

                const pdfBytes = await newPdf.save();
                pdfs.push(pdfBytes);
                filenames.push(`${baseName}_page_${pageNum}.pdf`);
            }
        } else if (options.mode === 'ranges' && options.ranges) {
            for (let i = 0; i < options.ranges.length; i++) {
                this.checkAborted();

                const range = options.ranges[i];

                this.updateProgress({
                    stage: 'processing',
                    progress: 10 + Math.round(((i + 1) / options.ranges.length) * 70),
                    message: `Đang tách trang ${range.start}-${range.end}...`
                });

                if (range.start < 1 || range.end > totalPages || range.start > range.end) {
                    throw new Error(`Invalid range: ${range.start}-${range.end}`);
                }

                const newPdf = await PDFDocument.create();
                const pageIndices = Array.from(
                    { length: range.end - range.start + 1 },
                    (_, idx) => range.start - 1 + idx
                );

                const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
                copiedPages.forEach(page => newPdf.addPage(page));

                const pdfBytes = await newPdf.save();
                pdfs.push(pdfBytes);
                filenames.push(`${baseName}_pages_${range.start}-${range.end}.pdf`);
            }
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return { pdfs, filenames };
    }
}
