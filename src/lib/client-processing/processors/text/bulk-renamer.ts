import { BaseProcessor } from '../../core/base-processor';

export interface RenameOptions {
    mode: 'prefix' | 'suffix' | 'regex';
    prefix?: string;
    suffix?: string;
    regexPattern?: string;
    regexReplacement?: string;
}

export interface RenamedFile {
    original: File;
    newName: string;
    blob: Blob;
}

export class BulkRenamerProcessor extends BaseProcessor<{ files: File[]; options: RenameOptions }, RenamedFile[]> {
    async process({ files, options }: { files: File[]; options: RenameOptions }): Promise<RenamedFile[]> {
        const results: RenamedFile[] = [];

        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const progress = Math.round(((i + 1) / files.length) * 100);

            this.updateProgress({
                stage: 'processing',
                progress,
                message: `Đang đổi tên file ${i + 1}/${files.length}`,
                currentFile: file.name,
                totalFiles: files.length,
                processedFiles: i
            });

            const newName = this.renameFile(file.name, options);
            const blob = new Blob([await file.arrayBuffer()], { type: file.type });

            results.push({
                original: file,
                newName,
                blob
            });
        }

        this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
        return results;
    }

    private renameFile(filename: string, options: RenameOptions): string {
        const lastDotIndex = filename.lastIndexOf('.');
        const name = lastDotIndex > 0 ? filename.substring(0, lastDotIndex) : filename;
        const ext = lastDotIndex > 0 ? filename.substring(lastDotIndex) : '';

        let newName = name;

        switch (options.mode) {
            case 'prefix':
                newName = (options.prefix || '') + name;
                break;

            case 'suffix':
                newName = name + (options.suffix || '');
                break;

            case 'regex':
                if (options.regexPattern) {
                    try {
                        const regex = new RegExp(options.regexPattern, 'g');
                        newName = name.replace(regex, options.regexReplacement || '');
                    } catch (error) {
                        throw new Error('Invalid regex pattern');
                    }
                }
                break;
        }

        return newName + ext;
    }
}
