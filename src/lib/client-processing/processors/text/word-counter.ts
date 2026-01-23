import { BaseProcessor } from '../../core/base-processor';

export interface WordCountResult {
    words: number;
    characters: number;
    charactersNoSpaces: number;
    sentences: number;
    paragraphs: number;
    readingTime: number; // minutes
    speakingTime: number; // minutes
}

export class WordCounterProcessor extends BaseProcessor<string, WordCountResult> {
    async process(text: string): Promise<WordCountResult> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang đếm...' });

        const words = text.match(/\b\w+\b/g) || [];
        const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
        const paragraphs = text.split(/\n\n+/).filter(p => p.trim().length > 0);

        const result: WordCountResult = {
            words: words.length,
            characters: text.length,
            charactersNoSpaces: text.replace(/\s/g, '').length,
            sentences: sentences.length,
            paragraphs: paragraphs.length,
            readingTime: Math.ceil(words.length / 200), // 200 words/min
            speakingTime: Math.ceil(words.length / 130)  // 130 words/min
        };

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return result;
    }
}
