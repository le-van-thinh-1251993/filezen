import { BaseProcessor } from '../../core/base-processor';

const LOREM_WORDS = [
    'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
    'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
    'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
    'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
    'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
    'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
    'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
    'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum'
];

export interface LoremIpsumOptions {
    count: number;
    unit: 'words' | 'sentences' | 'paragraphs';
}

export class LoremIpsumProcessor extends BaseProcessor<LoremIpsumOptions, string> {
    async process(options: LoremIpsumOptions): Promise<string> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang tạo văn bản...' });

        let result = '';

        switch (options.unit) {
            case 'words':
                result = this.generateWords(options.count);
                break;
            case 'sentences':
                result = this.generateSentences(options.count);
                break;
            case 'paragraphs':
                result = this.generateParagraphs(options.count);
                break;
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return result;
    }

    private generateWords(count: number): string {
        const words: string[] = [];
        for (let i = 0; i < count; i++) {
            words.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
        }
        return words.join(' ');
    }

    private generateSentences(count: number): string {
        const sentences: string[] = [];
        for (let i = 0; i < count; i++) {
            const wordCount = 10 + Math.floor(Math.random() * 10);
            const words = this.generateWords(wordCount);
            sentences.push(words.charAt(0).toUpperCase() + words.slice(1) + '.');
        }
        return sentences.join(' ');
    }

    private generateParagraphs(count: number): string {
        const paragraphs: string[] = [];
        for (let i = 0; i < count; i++) {
            const sentenceCount = 3 + Math.floor(Math.random() * 4);
            paragraphs.push(this.generateSentences(sentenceCount));
        }
        return paragraphs.join('\n\n');
    }
}
