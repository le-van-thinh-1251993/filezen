import mammoth from 'mammoth';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export class WordToTextProcessor extends BaseProcessor<File, string> {
    async process(file: File): Promise<string> {
        this.updateProgress({ stage: 'reading', progress: 20, message: 'Reading Word file...' });

        const arrayBuffer = await readFileAsArrayBuffer(file);

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Extracting text...' });

        const result = await mammoth.extractRawText({ arrayBuffer });

        this.updateProgress({ stage: 'done', progress: 100, message: 'Completed!' });

        return result.value;
    }
}

export class WordToHTMLProcessor extends BaseProcessor<File, string> {
    async process(file: File): Promise<string> {
        this.updateProgress({ stage: 'reading', progress: 20, message: 'Reading Word file...' });

        const arrayBuffer = await readFileAsArrayBuffer(file);

        this.updateProgress({ stage: 'processing', progress: 50, message: 'Converting to HTML...' });

        const result = await mammoth.convertToHtml({ arrayBuffer });

        this.updateProgress({ stage: 'done', progress: 100, message: 'Completed!' });

        return result.value;
    }
}

export interface DuplicateResult {
    lines: string[];
    count: number;
}

export class TextDuplicateProcessor extends BaseProcessor<File, DuplicateResult> {
    async process(file: File): Promise<DuplicateResult> {
        this.updateProgress({ stage: 'reading', progress: 20, message: 'Reading file...' });

        const arrayBuffer = await readFileAsArrayBuffer(file);
        const { value: text } = await mammoth.extractRawText({ arrayBuffer });

        this.updateProgress({ stage: 'processing', progress: 40, message: 'Analyzing text...' });

        const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l.length > 0);
        const counts = new Map<string, number>();

        lines.forEach(line => {
            counts.set(line, (counts.get(line) || 0) + 1);
        });

        const duplicates = Array.from(counts.entries())
            .filter(([_, count]) => count > 1)
            .map(([line, count]) => `${line} (${count} times)`);

        this.updateProgress({ stage: 'done', progress: 100, message: 'Completed!' });

        return {
            lines: duplicates,
            count: duplicates.length
        };
    }
}
