import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ProtectPDFOptions {
    file: File;
    userPassword: string;
    ownerPassword?: string;
}

export class ProtectPDFProcessor extends BaseProcessor<ProtectPDFOptions, ArrayBuffer> {

    // Worker code as a string to avoid build/bundling issues entirely
    private getWorkerCode() {
        return `
            // Load PDF-Lib from unpkg
            importScripts('https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js');

            self.onmessage = async function(e) {
                try {
                    const { fileBuffer, userPassword, ownerPassword } = e.data;
                    
                    if (!self.PDFLib) {
                        throw new Error('PDFLib failed to load in worker');
                    }

                    const { PDFDocument } = self.PDFLib;
                    
                    // Report progress
                    self.postMessage({ type: 'progress', data: { stage: 'reading', progress: 30, message: 'Đang đọc file PDF...' } });
                    
                    // Create new doc to ensure clean state
                    const newPdfDoc = await PDFDocument.create();
                    const sourceDoc = await PDFDocument.load(fileBuffer);
                    
                    // Copy pages
                    const copiedPages = await newPdfDoc.copyPages(sourceDoc, sourceDoc.getPageIndices());
                    copiedPages.forEach(page => newPdfDoc.addPage(page));

                    self.postMessage({ type: 'progress', data: { stage: 'processing', progress: 60, message: 'Đang thiết lập mật khẩu...' } });

                    // Encrypt
                    if (typeof newPdfDoc.encrypt !== 'function') {
                         throw new Error('Encrypt method missing in Worker PDFLib instance');
                    }

                    newPdfDoc.encrypt({
                        userPassword: userPassword || '',
                        ownerPassword: ownerPassword || userPassword || '',
                        permissions: {
                            printing: 'highResolution',
                            modifying: false,
                            copying: false,
                            annotating: false,
                            fillingForms: false,
                            contentAccessibility: false,
                            documentAssembly: false,
                        },
                    });

                    self.postMessage({ type: 'progress', data: { stage: 'generating', progress: 80, message: 'Đang lưu file...' } });

                    const pdfBytes = await newPdfDoc.save();
                    
                    // Send back result
                    self.postMessage({ type: 'complete', result: pdfBytes }, [pdfBytes.buffer]);

                } catch (error) {
                    self.postMessage({ type: 'error', error: error.message });
                }
            };
        `;
    }

    async process(options: ProtectPDFOptions): Promise<ArrayBuffer> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang khởi tạo Worker...' });

        if (!options.userPassword && !options.ownerPassword) {
            throw new Error('Vui lòng nhập mật khẩu người dùng hoặc mật khẩu chủ sở hữu.');
        }

        const arrayBuffer = await readFileAsArrayBuffer(options.file);

        return new Promise((resolve, reject) => {
            // Create Blob for Worker
            const blob = new Blob([this.getWorkerCode()], { type: 'application/javascript' });
            const workerUrl = URL.createObjectURL(blob);
            const worker = new Worker(workerUrl);

            worker.onmessage = (e) => {
                const { type, data, result, error } = e.data;

                if (type === 'progress') {
                    this.updateProgress(data);
                } else if (type === 'complete') {
                    this.updateProgress({ stage: 'done', progress: 100, message: 'Bảo vệ file thành công!' });
                    worker.terminate();
                    URL.revokeObjectURL(workerUrl);
                    resolve(result.buffer as ArrayBuffer);
                } else if (type === 'error') {
                    worker.terminate();
                    URL.revokeObjectURL(workerUrl);
                    reject(new Error(error));
                }
            };

            worker.onerror = (e) => {
                worker.terminate();
                URL.revokeObjectURL(workerUrl);
                console.error('Worker Error:', e);
                reject(new Error('Lỗi xử lý trong Worker. Vui lòng thử lại.'));
            };

            // Send data to worker
            worker.postMessage({
                fileBuffer: arrayBuffer,
                userPassword: options.userPassword,
                ownerPassword: options.ownerPassword
            }, [arrayBuffer]); // Transfer buffer ownership for performance
        });
    }
}
