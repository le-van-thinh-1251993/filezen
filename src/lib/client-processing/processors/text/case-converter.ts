import { BaseProcessor } from '../../core/base-processor';

export type CaseType =
    | 'uppercase'
    | 'lowercase'
    | 'titlecase'
    | 'sentencecase'
    | 'camelcase'
    | 'pascalcase'
    | 'snakecase'
    | 'kebabcase';

export class CaseConverterProcessor extends BaseProcessor<{ text: string; caseType: CaseType }, string> {
    async process({ text, caseType }: { text: string; caseType: CaseType }): Promise<string> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang chuyển đổi...' });

        let result: string;

        switch (caseType) {
            case 'uppercase':
                result = text.toUpperCase();
                break;

            case 'lowercase':
                result = text.toLowerCase();
                break;

            case 'titlecase':
                result = text.replace(/\w\S*/g, (txt) =>
                    txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
                );
                break;

            case 'sentencecase':
                result = text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
                break;

            case 'camelcase':
                result = text
                    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) =>
                        index === 0 ? word.toLowerCase() : word.toUpperCase()
                    )
                    .replace(/\s+/g, '');
                break;

            case 'pascalcase':
                result = text
                    .replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => word.toUpperCase())
                    .replace(/\s+/g, '');
                break;

            case 'snakecase':
                result = text.toLowerCase().replace(/\s+/g, '_');
                break;

            case 'kebabcase':
                result = text.toLowerCase().replace(/\s+/g, '-');
                break;

            default:
                result = text;
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return result;
    }
}
