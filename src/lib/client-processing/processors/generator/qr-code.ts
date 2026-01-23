import QRCode from 'qrcode';
import { BaseProcessor } from '../../core/base-processor';

export interface QRCodeOptions {
    data: string;
    size: number;
    errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
    color: {
        dark: string;
        light: string;
    };
}

export class QRCodeProcessor extends BaseProcessor<QRCodeOptions, string> {
    async process(options: QRCodeOptions): Promise<string> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang tạo QR code...' });

        try {
            const dataUrl = await QRCode.toDataURL(options.data, {
                width: options.size,
                errorCorrectionLevel: options.errorCorrectionLevel,
                color: options.color
            });

            this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
            return dataUrl;
        } catch (error) {
            throw new Error('Failed to generate QR code');
        }
    }
}
