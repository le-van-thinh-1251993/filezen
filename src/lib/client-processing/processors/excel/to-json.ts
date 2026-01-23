import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ExcelToJSONOptions {
    file: File;
    sheetName?: string;
}

export class ExcelToJSONProcessor extends BaseProcessor<ExcelToJSONOptions, object[]> {
    async process(options: ExcelToJSONOptions): Promise<object[]> {
        this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc Excel...' });

        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });

        this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi...' });

        const sheetName = options.sheetName || workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];

        if (!worksheet) {
            throw new Error(`Sheet "${sheetName}" not found`);
        }

        const json = XLSX.utils.sheet_to_json(worksheet) as object[];

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return json;
    }
}
