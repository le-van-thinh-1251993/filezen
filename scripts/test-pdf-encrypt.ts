
import { PDFDocument } from 'pdf-lib';

async function testEncryption() {
    console.log('Testing pdf-lib encryption...');
    try {
        const doc = await PDFDocument.create();
        console.log('Document created.');

        if (typeof doc.encrypt === 'function') {
            console.log('SUCCESS: encrypt method exists on PDFDocument.');
        } else {
            console.error('FAILURE: encrypt method DOES NOT exist on PDFDocument.');
            console.log('Keys on doc:', Object.keys(doc));
        }
    } catch (err) {
        console.error('Error during test:', err);
    }
}

testEncryption();
