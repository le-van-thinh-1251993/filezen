import * as XLSX from 'xlsx';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ExcelToPDFOptions {
    file: File;
    sheetNames?: string[]; // If not specified, convert all sheets
    orientation?: 'portrait' | 'landscape';
    pageSize?: 'a4' | 'letter' | 'legal';
}

export class ExcelToPDFProcessor extends BaseProcessor<ExcelToPDFOptions, Uint8Array> {
    async process(options: ExcelToPDFOptions): Promise<Uint8Array> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc Excel...' });

        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });

        const sheetsToConvert = options.sheetNames || workbook.SheetNames;

        this.updateProgress({ stage: 'processing', progress: 30, message: 'Đang chuyển đổi sang PDF...' });

        const pdfDoc = await PDFDocument.create();
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const fontSize = 10;
        const lineHeight = 15;

        for (let i = 0; i < sheetsToConvert.length; i++) {
            this.checkAborted();

            const sheetName = sheetsToConvert[i];
            const progress = 30 + Math.round(((i + 1) / sheetsToConvert.length) * 60);

            this.updateProgress({
                stage: 'processing',
                progress,
                message: `Đang xử lý sheet ${i + 1}/${sheetsToConvert.length}...`,
                currentFile: sheetName,
                totalFiles: sheetsToConvert.length,
                processedFiles: i
            });

            const sheet = workbook.Sheets[sheetName];
            if (!sheet) continue;

            const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];
            if (data.length === 0) continue;

            let page = pdfDoc.addPage();
            const { width, height } = page.getSize();
            const x = 50;
            let y = height - 50;

            // Draw Title
            page.drawText(sheetName, { x, y, size: 14, font, color: rgb(0, 0, 0) });
            y -= 30;

            for (const row of data) {
                if (y < 50) {
                    page = pdfDoc.addPage();
                    y = height - 50;
                }

                // Simple text joining for now
                // In a real table implementation we would calculate column widths
                const rowText = row.map((cell: any) => String(cell || '')).join('  |  ');

                // Truncate if too long
                let textToDraw = rowText;
                if (rowText.length > 100) {
                    textToDraw = rowText.substring(0, 100) + '...';
                }

                page.drawText(textToDraw, { x, y, size: fontSize, font });
                y -= lineHeight;

                // Draw underline
                page.drawLine({
                    start: { x, y: y + 5 },
                    end: { x: width - 50, y: y + 5 },
                    thickness: 0.5,
                    color: rgb(0.9, 0.9, 0.9),
                });
            }
        }

        this.updateProgress({ stage: 'finalizing', progress: 95, message: 'Đang hoàn thiện PDF...' });

        const pdfBytes = await pdfDoc.save();

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return pdfBytes;
    }
}
