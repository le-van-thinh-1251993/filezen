import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsText } from '../../utils/file-utils';

export interface CSVToExcelOptions {
    file: File;
    delimiter?: string;
}

export class CSVToExcelProcessor extends BaseProcessor<CSVToExcelOptions, ArrayBuffer> {
    async process(options: CSVToExcelOptions): Promise<ArrayBuffer> {
        this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc CSV...' });

        const text = await readFileAsText(options.file);

        this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi sang Excel...' });

        // Parse CSV using XLSX
        const workbook = XLSX.read(text, {
            type: 'string',
            raw: true
        });

        // Convert to Excel format
        const excelBuffer = XLSX.write(workbook, {
            type: 'array',
            bookType: 'xlsx',
            compression: true
        });

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return excelBuffer as ArrayBuffer;
    }
}
