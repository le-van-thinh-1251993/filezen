import Papa from '../../utils/simple-csv';
import { BaseProcessor } from '../../core/base-processor';

export class CSVToJSONProcessor extends BaseProcessor<string, object[]> {
    async process(csvText: string): Promise<object[]> {
        this.updateProgress({ stage: 'processing', progress: 30, message: 'Đang parse CSV...' });

        return new Promise((resolve, reject) => {
            Papa.parse(csvText, {
                header: true,
                skipEmptyLines: true,
                complete: (results) => {
                    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
                    resolve(results.data as object[]);
                },
                error: (error) => {
                    reject(new Error(`CSV parse error: ${error.message}`));
                }
            });
        });
    }
}
