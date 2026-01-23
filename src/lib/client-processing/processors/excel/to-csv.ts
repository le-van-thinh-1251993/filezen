import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ExcelToCSVOptions {
    file: File;
    sheetName?: string;
}

export class ExcelToCSVProcessor extends BaseProcessor<ExcelToCSVOptions, string> {
    async process(options: ExcelToCSVOptions): Promise<string> {
        this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc Excel...' });

        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });

        this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi...' });

        const sheetName = options.sheetName || workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
            throw new Error(`Sheet "${sheetName}" not found`);
        }

        const csv = XLSX.utils.sheet_to_csv(worksheet);

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return csv;
    }
}
