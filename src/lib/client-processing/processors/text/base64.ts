import { BaseProcessor } from '../../core/base-processor';

export class Base64Processor extends BaseProcessor<{ text: string; mode: 'encode' | 'decode' }, string> {
    async process({ text, mode }: { text: string; mode: 'encode' | 'decode' }): Promise<string> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang xử lý...' });

        let result: string;

        try {
            if (mode === 'encode') {
                // Support Unicode
                result = btoa(unescape(encodeURIComponent(text)));
            } else {
                result = decodeURIComponent(escape(atob(text)));
            }
        } catch (error) {
            throw new Error(`Invalid ${mode === 'encode' ? 'text' : 'Base64 string'}`);
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return result;
    }
}
