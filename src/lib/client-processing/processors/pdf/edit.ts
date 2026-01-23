import { PDFDocument, degrees } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface PDFEditOptions {
    file: File;
    operations: PDFEditOperation[];
}

export type PDFEditOperation =
    | { type: 'rotate'; pageIndex: number; angle: 90 | 180 | 270 }
    | { type: 'reorder'; newOrder: number[] } // Array of page indices in new order
    | { type: 'delete'; pageIndices: number[] };

export class PDFEditProcessor extends BaseProcessor<PDFEditOptions, Uint8Array> {
    async process(options: PDFEditOptions): Promise<Uint8Array> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc PDF...' });

        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const pdfDoc = await PDFDocument.load(arrayBuffer);

        this.updateProgress({ stage: 'processing', progress: 30, message: 'Đang xử lý PDF...' });

        for (let i = 0; i < options.operations.length; i++) {
            this.checkAborted();

            const op = options.operations[i];
            const progress = 30 + Math.round(((i + 1) / options.operations.length) * 60);
            this.updateProgress({
                stage: 'processing',
                progress,
                message: `Đang áp dụng thao tác ${i + 1}/${options.operations.length}...`
            });

            switch (op.type) {
                case 'rotate':
                    await this.rotatePage(pdfDoc, op.pageIndex, op.angle);
                    break;
                case 'reorder':
                    await this.reorderPages(pdfDoc, op.newOrder);
                    break;
                case 'delete':
                    await this.deletePages(pdfDoc, op.pageIndices);
                    break;
            }
        }

        this.updateProgress({ stage: 'finalizing', progress: 95, message: 'Đang hoàn thiện PDF...' });

        const pdfBytes = await pdfDoc.save();

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return pdfBytes;
    }

    private async rotatePage(pdfDoc: PDFDocument, pageIndex: number, angle: number) {
        const page = pdfDoc.getPage(pageIndex);
        const currentRotation = page.getRotation().angle;
        page.setRotation(degrees(currentRotation + angle));
    }

    private async reorderPages(pdfDoc: PDFDocument, newOrder: number[]) {
        // Create a new PDF with pages in the new order
        const newPdfDoc = await PDFDocument.create();

        for (const pageIndex of newOrder) {
            const [copiedPage] = await newPdfDoc.copyPages(pdfDoc, [pageIndex]);
            newPdfDoc.addPage(copiedPage);
        }

        // Replace all pages in original doc
        const pageCount = pdfDoc.getPageCount();
        for (let i = pageCount - 1; i >= 0; i--) {
            pdfDoc.removePage(i);
        }

        // Copy pages from new doc back to original
        const copiedPages = await pdfDoc.copyPages(newPdfDoc, newPdfDoc.getPageIndices());
        for (const page of copiedPages) {
            pdfDoc.addPage(page);
        }
    }

    private async deletePages(pdfDoc: PDFDocument, pageIndices: number[]) {
        // Sort in descending order to avoid index shifting issues
        const sortedIndices = [...pageIndices].sort((a, b) => b - a);

        for (const index of sortedIndices) {
            pdfDoc.removePage(index);
        }
    }
}
