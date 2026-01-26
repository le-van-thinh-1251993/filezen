import mammoth from 'mammoth';
import { jsPDF } from 'jspdf';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export class WordToPDFProcessor extends BaseProcessor<{ file: File }, ArrayBuffer> {
    async process(options: { file: File }): Promise<ArrayBuffer> {
        this.updateProgress({ stage: 'reading', progress: 20, message: 'Reading Word file...' });
        const arrayBuffer = await readFileAsArrayBuffer(options.file);

        this.updateProgress({ stage: 'processing', progress: 40, message: 'Converting to HTML...' });

        // Convert DOCX to raw HTML using Mammoth
        // We use some basic style mappings to make it look decent
        const result = await mammoth.convertToHtml({ arrayBuffer }, {
            styleMap: [
                "p[style-name='Title'] => h1:fresh",
                "p[style-name='Heading 1'] => h1:fresh",
                "p[style-name='Heading 2'] => h2:fresh",
                "p[style-name='Heading 3'] => h3:fresh",
                "p[style-name='Heading 4'] => h4:fresh",
                "p[style-name='Heading 5'] => h5:fresh",
                "p[style-name='Heading 6'] => h6:fresh",
            ]
        });

        let html = result.value;

        // Add some basic CSS to the HTML to improve rendering in PDF
        html = `
            <div style="font-family: Helvetica, Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #000;">
                <style>
                    h1 { font-size: 24pt; font-weight: bold; margin-bottom: 12pt; }
                    h2 { font-size: 18pt; font-weight: bold; margin-bottom: 10pt; margin-top: 14pt; }
                    h3 { font-size: 14pt; font-weight: bold; margin-bottom: 8pt; margin-top: 12pt; }
                    p { margin-bottom: 10pt; text-align: justify; }
                    table { border-collapse: collapse; width: 100%; margin-bottom: 10pt; }
                    td, th { border: 1px solid #ddd; padding: 6px; }
                    ul, ol { margin-bottom: 10pt; }
                </style>
                ${html}
            </div>
        `;

        this.updateProgress({ stage: 'generating', progress: 60, message: 'Rendering PDF...' });

        if (typeof document === 'undefined') {
            throw new Error('Word to PDF conversion requires a browser environment.');
        }

        return new Promise((resolve, reject) => {
            try {
                // Create a temporary container for rendering
                const container = document.createElement('div');
                container.style.position = 'fixed';
                container.style.left = '-9999px';
                container.style.top = '0';
                container.style.width = '595pt'; // A4 width in points
                container.innerHTML = html;
                document.body.appendChild(container);

                const doc = new jsPDF({
                    orientation: 'p',
                    unit: 'pt',
                    format: 'a4'
                });

                doc.html(container, {
                    callback: (doc) => {
                        const output = doc.output('arraybuffer');
                        document.body.removeChild(container);
                        this.updateProgress({ stage: 'done', progress: 100, message: 'Done!' });
                        resolve(output);
                    },
                    x: 40,
                    y: 40,
                    width: 515, // 595 - 40 - 40
                    windowWidth: 595 // Match container width for consistent scaling
                });
            } catch (err) {
                reject(err);
            }
        });
    }
}
