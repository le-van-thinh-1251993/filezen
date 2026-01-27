/* eslint-disable @typescript-eslint/no-require-imports */
const fs = require('fs');
const path = require('path');

const src = path.join(__dirname, '../node_modules/pdf-lib/dist/pdf-lib.min.js');
const destDir = path.join(__dirname, '../public/libs');
const dest = path.join(destDir, 'pdf-lib.min.js');

console.log(`Source: ${src}`);
console.log(`Dest: ${dest}`);

try {
    if (!fs.existsSync(destDir)) {
        console.log('Creating directory...');
        fs.mkdirSync(destDir, { recursive: true });
    }

    if (fs.existsSync(src)) {
        fs.copyFileSync(src, dest);
        console.log(`SUCCESS: Copied pdf-lib.min.js to ${dest}`);
        const stats = fs.statSync(dest);
        console.log(`File size: ${stats.size} bytes`);
    } else {
        console.error(`ERROR: Source file not found at ${src}`);
    }
} catch (err) {
    console.error('ERROR during copy:', err);
}
