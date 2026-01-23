import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export class ExcelToCSVProcessor extends BaseProcessor<File, string> {
    async process(file: File): Promise<string> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Reading Excel file...' });

        const arrayBuffer = await readFileAsArrayBuffer(file);
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });

        // Default to first sheet
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Converting to CSV...' });

        const csv = XLSX.utils.sheet_to_csv(sheet);

        this.updateProgress({ stage: 'done', progress: 100, message: 'Completed!' });

        return csv;
    }
}

export class ExcelToJSONProcessor extends BaseProcessor<File, any[]> {
    async process(file: File): Promise<any[]> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Reading Excel file...' });

        const arrayBuffer = await readFileAsArrayBuffer(file);
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });

        // Default to first sheet
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Converting to JSON...' });

        const json = XLSX.utils.sheet_to_json(sheet);

        this.updateProgress({ stage: 'done', progress: 100, message: 'Completed!' });

        return json;
    }
}

export class ExcelToHTMLProcessor extends BaseProcessor<File, string> {
    async process(file: File): Promise<string> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Reading Excel file...' });

        const arrayBuffer = await readFileAsArrayBuffer(file);
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });

        // Default to first sheet
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Converting to HTML...' });

        const html = XLSX.utils.sheet_to_html(sheet);

        this.updateProgress({ stage: 'done', progress: 100, message: 'Completed!' });

        return html;
    }
}
