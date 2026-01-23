import { BaseProcessor } from '../../core/base-processor';

export class JSONBeautifierProcessor extends BaseProcessor<string, string> {
    async process(jsonText: string): Promise<string> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang format JSON...' });

        try {
            const parsed = JSON.parse(jsonText);
            const beautified = JSON.stringify(parsed, null, 2);

            this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
            return beautified;
        } catch (error) {
            throw new Error('Invalid JSON format');
        }
    }
}
