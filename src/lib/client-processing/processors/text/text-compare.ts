import { diffLines, Change } from '../../utils/diff-engine';
import { BaseProcessor } from '../../core/base-processor';

export interface TextCompareResult {
    changes: Change[];
    added: number;
    removed: number;
    unchanged: number;
}

export class TextCompareProcessor extends BaseProcessor<{ text1: string; text2: string }, TextCompareResult> {
    async process({ text1, text2 }: { text1: string; text2: string }): Promise<TextCompareResult> {
        this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang so sánh...' });

        const changes = diffLines(text1, text2);

        const result: TextCompareResult = {
            changes,
            added: changes.filter(c => c.added).reduce((sum, c) => sum + (c.count || 0), 0),
            removed: changes.filter(c => c.removed).reduce((sum, c) => sum + (c.count || 0), 0),
            unchanged: changes.filter(c => !c.added && !c.removed).reduce((sum, c) => sum + (c.count || 0), 0)
        };

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return result;
    }
}
