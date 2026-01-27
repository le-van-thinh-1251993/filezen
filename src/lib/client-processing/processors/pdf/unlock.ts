
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface UnlockPDFOptions {
    file: File;
}

/**
 * PDF RESTRICTIONS REMOVAL ENGINE
 * Removes copy/edit/print restrictions from PDFs without requiring password
 * Works by loading PDF with ignoreEncryption and re-saving without restrictions
 */
const GET_WORKER_CODE = (pdfLibUrl: string) => `
    importScripts('${pdfLibUrl}');
    
    self.onmessage = async (e) => {
        try {
            const { fileBuffer } = e.data;
            const PDFLib = self.PDFLib;
            
            // Load PDF and ignore any encryption/restrictions
            const pdfDoc = await PDFLib.PDFDocument.load(fileBuffer, { 
                ignoreEncryption: true,
                updateMetadata: false
            });
            
            // Save without any encryption or restrictions
            const unlockedBytes = await pdfDoc.save({ 
                useObjectStreams: false,
                addDefaultPage: false
            });
            
            self.postMessage({ type: 'complete', result: unlockedBytes }, [unlockedBytes.buffer]);
        } catch (err) {
            // If file has user password (cannot open without it), inform user
            if (err.message && (err.message.includes('password') || err.message.includes('encrypted'))) {
                self.postMessage({ 
                    type: 'error', 
                    error: 'This PDF requires a password to open. This tool only removes copy/edit/print restrictions from PDFs that can be opened without a password.' 
                });
            } else {
                self.postMessage({ type: 'error', error: err.message || 'Failed to process PDF' });
            }
        }
    };
`;

export class UnlockPDFProcessor extends BaseProcessor<UnlockPDFOptions, ArrayBuffer> {
    async process(options: UnlockPDFOptions): Promise<ArrayBuffer> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang khởi tạo engine gỡ bỏ hạn chế...' });
        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const libUrl = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';

        return new Promise((resolve, reject) => {
            const workerCode = GET_WORKER_CODE(libUrl);
            const blob = new Blob([workerCode], { type: 'application/javascript' });
            const worker = new Worker(URL.createObjectURL(blob));

            worker.onmessage = (e) => {
                if (e.data.type === 'complete') {
                    this.updateProgress({ stage: 'processing', progress: 100, message: 'Đã gỡ bỏ hạn chế thành công!' });
                    resolve(e.data.result);
                } else if (e.data.type === 'error') {
                    reject(new Error(e.data.error));
                }
                worker.terminate();
            };

            worker.onerror = (e) => {
                reject(new Error('Worker error: ' + e.message));
                worker.terminate();
            };

            this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang gỡ bỏ hạn chế PDF...' });
            worker.postMessage({ fileBuffer: arrayBuffer }, [arrayBuffer]);
        });
    }
}
