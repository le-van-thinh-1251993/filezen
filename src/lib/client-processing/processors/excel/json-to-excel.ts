import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsText } from '../../utils/file-utils';

export interface JSONToExcelOptions {
    file: File;
    sheetName?: string;
}

export class JSONToExcelProcessor extends BaseProcessor<JSONToExcelOptions, ArrayBuffer> {
    async process(options: JSONToExcelOptions): Promise<ArrayBuffer> {
        this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc JSON...' });

        const text = await readFileAsText(options.file);
        const json = JSON.parse(text);

        this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi sang Excel...' });

        // Convert JSON to worksheet
        const worksheet = XLSX.utils.json_to_sheet(Array.isArray(json) ? json : [json]);

        // Create workbook
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, options.sheetName || 'Sheet1');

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
