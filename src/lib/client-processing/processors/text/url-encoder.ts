import { BaseProcessor } from '../../core/base-processor';

export class URLEncoderProcessor extends BaseProcessor<{ text: string; mode: 'encode' | 'decode' }, string> {
    async process({ text, mode }: { text: string; mode: 'encode' | 'decode' }): Promise<string> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang xử lý...' });

        let result: string;

        try {
            if (mode === 'encode') {
                result = encodeURIComponent(text);
            } else {
                result = decodeURIComponent(text);
            }
        } catch (error) {
            throw new Error(`Invalid ${mode === 'encode' ? 'text' : 'encoded URL'}`);
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return result;
    }
}
