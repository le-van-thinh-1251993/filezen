import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ExcelMergeOptions {
    files: File[];
    mergeType: 'sheets' | 'rows'; // sheets: combine as separate sheets, rows: append rows
    outputName?: string;
}

export interface ExcelMergeResult {
    data: Uint8Array;
    filename: string;
}

export class ExcelMergeProcessor extends BaseProcessor<ExcelMergeOptions, ExcelMergeResult> {
    async process(options: ExcelMergeOptions): Promise<ExcelMergeResult> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc các file Excel...' });

        const workbooks: XLSX.WorkBook[] = [];

        for (let i = 0; i < options.files.length; i++) {
            this.checkAborted();

            const file = options.files[i];
            const progress = 10 + Math.round(((i + 1) / options.files.length) * 30);

            this.updateProgress({
                stage: 'reading',
                progress,
                message: `Đang đọc file ${i + 1}/${options.files.length}...`,
                currentFile: file.name,
                totalFiles: options.files.length,
                processedFiles: i
            });

            const arrayBuffer = await readFileAsArrayBuffer(file);
            const workbook = XLSX.read(arrayBuffer, { type: 'array' });
            workbooks.push(workbook);
        }

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang gộp dữ liệu...' });

        let mergedWorkbook: XLSX.WorkBook;

        if (options.mergeType === 'sheets') {
            mergedWorkbook = this.mergeAsSheets(workbooks, options.files);
        } else {
            mergedWorkbook = this.mergeAsRows(workbooks);
        }

        this.updateProgress({ stage: 'finalizing', progress: 90, message: 'Đang tạo file Excel...' });

        const excelBuffer = XLSX.write(mergedWorkbook, {
            type: 'array',
            bookType: 'xlsx'
        });

        const filename = options.outputName || `merged_${Date.now()}.xlsx`;

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });

        return {
            data: new Uint8Array(excelBuffer),
            filename
        };
    }

    private mergeAsSheets(workbooks: XLSX.WorkBook[], files: File[]): XLSX.WorkBook {
        const mergedWorkbook = XLSX.utils.book_new();

        for (let i = 0; i < workbooks.length; i++) {
            const wb = workbooks[i];
            const fileBaseName = files[i].name.replace(/\.[^/.]+$/, '');

            for (const sheetName of wb.SheetNames) {
                const sheet = wb.Sheets[sheetName];
                const newSheetName = `${fileBaseName}_${sheetName}`.substring(0, 31); // Excel limit
                XLSX.utils.book_append_sheet(mergedWorkbook, sheet, newSheetName);
            }
        }

        return mergedWorkbook;
    }

    private mergeAsRows(workbooks: XLSX.WorkBook[]): XLSX.WorkBook {
        const mergedWorkbook = XLSX.utils.book_new();
        const allData: any[][] = [];
        let headers: any[] = [];

        for (const wb of workbooks) {
            // Use first sheet of each workbook
            const firstSheetName = wb.SheetNames[0];
            const sheet = wb.Sheets[firstSheetName];
            const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

            if (data.length === 0) continue;

            // Use headers from first workbook
            if (headers.length === 0) {
                headers = data[0];
                allData.push(headers);
            }

            // Append data rows (skip header)
            allData.push(...data.slice(1));
        }

        const mergedSheet = XLSX.utils.aoa_to_sheet(allData);
        XLSX.utils.book_append_sheet(mergedWorkbook, mergedSheet, 'Merged Data');

        return mergedWorkbook;
    }
}

export interface ExcelSplitOptions {
    file: File;
    splitType: 'sheets' | 'rows'; // sheets: each sheet to separate file, rows: split by row count
    rowsPerFile?: number; // Only for splitType: 'rows'
}

export interface ExcelSplitResult {
    files: Uint8Array[];
    filenames: string[];
}

export class ExcelSplitProcessor extends BaseProcessor<ExcelSplitOptions, ExcelSplitResult> {
    async process(options: ExcelSplitOptions): Promise<ExcelSplitResult> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc file Excel...' });

        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const workbook = XLSX.read(arrayBuffer, { type: 'array' });

        this.updateProgress({ stage: 'processing', progress: 30, message: 'Đang tách file...' });

        const files: Uint8Array[] = [];
        const filenames: string[] = [];
        const baseName = options.file.name.replace(/\.[^/.]+$/, '');

        if (options.splitType === 'sheets') {
            for (let i = 0; i < workbook.SheetNames.length; i++) {
                this.checkAborted();

                const sheetName = workbook.SheetNames[i];
                const progress = 30 + Math.round(((i + 1) / workbook.SheetNames.length) * 60);

                this.updateProgress({
                    stage: 'processing',
                    progress,
                    message: `Đang tách sheet ${i + 1}/${workbook.SheetNames.length}...`,
                    currentFile: sheetName,
                    totalFiles: workbook.SheetNames.length,
                    processedFiles: i
                });

                const newWorkbook = XLSX.utils.book_new();
                const sheet = workbook.Sheets[sheetName];
                XLSX.utils.book_append_sheet(newWorkbook, sheet, sheetName);

                const buffer = XLSX.write(newWorkbook, { type: 'array', bookType: 'xlsx' });
                files.push(new Uint8Array(buffer));
                filenames.push(`${baseName}_${sheetName}.xlsx`);
            }
        } else {
            // Split by rows
            const rowsPerFile = options.rowsPerFile || 1000;
            const firstSheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[firstSheetName];
            const data = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as any[][];

            if (data.length === 0) {
                throw new Error('Sheet is empty');
            }

            const headers = data[0];
            const rows = data.slice(1);
            const totalChunks = Math.ceil(rows.length / rowsPerFile);

            for (let i = 0; i < totalChunks; i++) {
                this.checkAborted();

                const progress = 30 + Math.round(((i + 1) / totalChunks) * 60);
                this.updateProgress({
                    stage: 'processing',
                    progress,
                    message: `Đang tách phần ${i + 1}/${totalChunks}...`,
                    totalFiles: totalChunks,
                    processedFiles: i
                });

                const start = i * rowsPerFile;
                const end = Math.min(start + rowsPerFile, rows.length);
                const chunkData = [headers, ...rows.slice(start, end)];

                const newWorkbook = XLSX.utils.book_new();
                const newSheet = XLSX.utils.aoa_to_sheet(chunkData);
                XLSX.utils.book_append_sheet(newWorkbook, newSheet, 'Data');

                const buffer = XLSX.write(newWorkbook, { type: 'array', bookType: 'xlsx' });
                files.push(new Uint8Array(buffer));
                filenames.push(`${baseName}_part${i + 1}.xlsx`);
            }
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });

        return { files, filenames };
    }
}
