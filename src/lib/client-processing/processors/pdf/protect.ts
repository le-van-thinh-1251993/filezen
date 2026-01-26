
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ProtectPDFOptions {
    file: File;
    userPassword: string;
    ownerPassword?: string;
}

/**
 * PDF ENCRYPTION ENGINE (Inlined from @pdfsmaller/pdf-encrypt-lite for stability)
 * This implements the PDF Standard Security Handler (Algorithm 2 & 3, RC4 128-bit)
 */
const PADDING = new Uint8Array([
    0x28, 0xBF, 0x4E, 0x5E, 0x4E, 0x75, 0x8A, 0x41,
    0x64, 0x00, 0x4E, 0x56, 0xFF, 0xFA, 0x01, 0x08,
    0x2E, 0x2E, 0x00, 0xB6, 0xD0, 0x68, 0x3E, 0x80,
    0x2F, 0x0C, 0xA9, 0xFE, 0x64, 0x53, 0x69, 0x7A
]);

function md5(data: Uint8Array): Uint8Array {
    const S = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
    const K = new Uint32Array([0xd76aa478, 0xe8c7b756, 0x242070db, 0xc1bdceee, 0xf57c0faf, 0x4787c62a, 0xa8304613, 0xfd469501, 0x698098d8, 0x8b44f7af, 0xffff5bb1, 0x895cd7be, 0x6b901122, 0xfd987193, 0xa679438e, 0x49b40821, 0xf61e2562, 0xc040b340, 0x265e5a51, 0xe9b6c7aa, 0xd62f105d, 0x02441453, 0xd8a1e681, 0xe7d3fbc8, 0x21e1cde6, 0xc33707d6, 0xf4d50d87, 0x455a14ed, 0xa9e3e905, 0xfcefa3f8, 0x676f02d9, 0x8d2a4c8a, 0xfffa3942, 0x8771f681, 0x6d9d6122, 0xfde5380c, 0xa4beea44, 0x4bdecfa9, 0xf6bb4b60, 0xbebfbc70, 0x289b7ec6, 0xeaa127fa, 0xd4ef3085, 0x04881d05, 0xd9d4d039, 0xe6db99e5, 0x1fa27cf8, 0xc4ac5665, 0xf4292244, 0x432aff97, 0xab9423a7, 0xfc93a039, 0x655b59c3, 0x8f0ccc92, 0xffeff47d, 0x85845dd1, 0x6fa87e4f, 0xfe2ce6e0, 0xa3014314, 0x4e0811a1, 0xf7537e82, 0xbd3af235, 0x2ad7d2bb, 0xeb86d391]);
    let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
    const msgLen = data.length, msgBitLen = msgLen * 8, msgLenPadded = ((msgLen + 9 + 63) & ~63);
    const msg = new Uint8Array(msgLenPadded);
    msg.set(data); msg[msgLen] = 0x80;
    const dataView = new DataView(msg.buffer);
    dataView.setUint32(msgLenPadded - 8, msgBitLen, true);
    for (let offset = 0; offset < msgLenPadded; offset += 64) {
        const chunk = new Uint32Array(msg.buffer, offset, 16);
        let a = a0, b = b0, c = c0, d = d0;
        for (let i = 0; i < 64; i++) {
            let f, g;
            if (i < 16) { f = (b & c) | ((~b) & d); g = i; }
            else if (i < 32) { f = (d & b) | ((~d) & c); g = (5 * i + 1) % 16; }
            else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
            else { f = c ^ (b | (~d)); g = (7 * i) % 16; }
            f = (f + a + K[i] + chunk[g]) >>> 0;
            a = d; d = c; c = b;
            b = (b + ((f << S[i]) | (f >>> (32 - S[i])))) >>> 0;
        }
        a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
    }
    const result = new Uint8Array(16);
    const view = new DataView(result.buffer);
    view.setUint32(0, a0, true); view.setUint32(4, b0, true); view.setUint32(8, c0, true); view.setUint32(12, d0, true);
    return result;
}

class RC4 {
    private s: Uint8Array;
    private i = 0;
    private j = 0;
    constructor(key: Uint8Array) {
        this.s = new Uint8Array(256);
        for (let i = 0; i < 256; i++) this.s[i] = i;
        let j = 0;
        for (let i = 0; i < 256; i++) {
            j = (j + this.s[i] + key[i % key.length]) & 0xFF;
            [this.s[i], this.s[j]] = [this.s[j], this.s[i]];
        }
    }
    process(data: Uint8Array): Uint8Array {
        const result = new Uint8Array(data.length);
        for (let k = 0; k < data.length; k++) {
            this.i = (this.i + 1) & 0xFF;
            this.j = (this.j + this.s[this.i]) & 0xFF;
            [this.s[this.i], this.s[this.j]] = [this.s[this.j], this.s[this.i]];
            const t = (this.s[this.i] + this.s[this.j]) & 0xFF;
            result[k] = data[k] ^ this.s[t];
        }
        return result;
    }
}

function bytesToHex(bytes: Uint8Array): string {
    return Array.from(bytes).map(b => b.toString(16).padStart(2, '0')).join('');
}

function hexToBytes(hex: string): Uint8Array {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
    return bytes;
}

/**
 * The Worker code string which will perform the actual encryption
 */
const GET_WORKER_CODE = (pdfLibUrl: string) => `
    importScripts('${pdfLibUrl}');
    
    ${md5.toString()}
    ${RC4.toString()}
    ${bytesToHex.toString()}
    ${hexToBytes.toString()}
    const PADDING = new Uint8Array([${PADDING.join(',')}]);

    function padPassword(password) {
        const pwdBytes = new TextEncoder().encode(password);
        const padded = new Uint8Array(32);
        if (pwdBytes.length >= 32) padded.set(pwdBytes.slice(0, 32));
        else { padded.set(pwdBytes); padded.set(PADDING.slice(0, 32 - pwdBytes.length), pwdBytes.length); }
        return padded;
    }

    function computeEncryptionKey(userPassword, ownerKey, permissions, fileId) {
        const paddedPwd = padPassword(userPassword);
        const hashInput = new Uint8Array(paddedPwd.length + ownerKey.length + 4 + fileId.length);
        hashInput.set(paddedPwd); hashInput.set(ownerKey, 32);
        hashInput[64] = permissions & 0xFF; hashInput[64+1] = (permissions >> 8) & 0xFF;
        hashInput[64+2] = (permissions >> 16) & 0xFF; hashInput[64+3] = (permissions >> 24) & 0xFF;
        hashInput.set(fileId, 68);
        let hash = md5(hashInput);
        for (let i = 0; i < 50; i++) hash = md5(hash.slice(0, 16));
        return hash.slice(0, 16);
    }

    function computeOwnerKey(ownerPassword, userPassword) {
        const paddedOwner = padPassword(ownerPassword || userPassword);
        let hash = md5(paddedOwner);
        for (let i = 0; i < 50; i++) hash = md5(hash);
        const paddedUser = padPassword(userPassword);
        let result = new Uint8Array(paddedUser);
        for (let i = 0; i < 20; i++) {
            const key = new Uint8Array(16);
            for (let j = 0; j < 16; j++) key[j] = hash[j] ^ i;
            const rc4 = new RC4(key);
            result = rc4.process(result);
        }
        return result;
    }

    function computeUserKey(encryptionKey, fileId) {
        const hashInput = new Uint8Array(PADDING.length + fileId.length);
        hashInput.set(PADDING); hashInput.set(fileId, PADDING.length);
        const rc4 = new RC4(encryptionKey);
        let result = rc4.process(md5(hashInput));
        for (let i = 1; i <= 19; i++) {
            const key = new Uint8Array(16);
            for (let j = 0; j < 16; j++) key[j] = encryptionKey[j] ^ i;
            const rc4iter = new RC4(key);
            result = rc4iter.process(result);
        }
        const finalResult = new Uint8Array(32);
        finalResult.set(result);
        return finalResult;
    }

    function encryptObject(data, objectNum, generationNum, encryptionKey) {
        const keyInput = new Uint8Array(encryptionKey.length + 5);
        keyInput.set(encryptionKey);
        keyInput[16] = objectNum & 0xFF; keyInput[17] = (objectNum >> 8) & 0xFF; keyInput[18] = (objectNum >> 16) & 0xFF;
        keyInput[19] = generationNum & 0xFF; keyInput[20] = (generationNum >> 8) & 0xFF;
        const objectKey = md5(keyInput);
        const rc4 = new RC4(objectKey.slice(0, Math.min(encryptionKey.length + 5, 16)));
        return rc4.process(data);
    }

    function encryptStringsInObject(obj, objectNum, generationNum, encryptionKey, PDFLib) {
        if (!obj) return;
        const { PDFString, PDFHexString, PDFDict, PDFArray } = PDFLib;
        if (obj instanceof PDFString) {
            obj.value = bytesToHex(encryptObject(obj.asBytes(), objectNum, generationNum, encryptionKey));
        } else if (obj instanceof PDFHexString) {
            obj.value = bytesToHex(encryptObject(hexToBytes(obj.asString()), objectNum, generationNum, encryptionKey));
        } else if (obj instanceof PDFDict) {
            obj.entries().forEach(([key, val]) => {
                const k = key.asString();
                if (k !== '/Length' && k !== '/Filter' && k !== '/DecodeParms') encryptStringsInObject(val, objectNum, generationNum, encryptionKey, PDFLib);
            });
        } else if (obj instanceof PDFArray) {
            obj.asArray().forEach(el => encryptStringsInObject(el, objectNum, generationNum, encryptionKey, PDFLib));
        }
    }

    self.onmessage = async (e) => {
        try {
            const { fileBuffer, userPassword, ownerPassword } = e.data;
            const PDFLib = self.PDFLib;
            const pdfDoc = await PDFLib.PDFDocument.load(fileBuffer, { ignoreEncryption: true });
            const context = pdfDoc.context;
            const trailer = context.trailerInfo;
            
            let fileId;
            if (trailer.ID && trailer.ID.length > 0) {
                fileId = hexToBytes(trailer.ID[0].toString().replace(/^<|>$/g, ''));
            } else {
                fileId = new Uint8Array(16);
                for(let i=0; i<16; i++) fileId[i] = Math.floor(Math.random()*256);
                const idHex = PDFLib.PDFHexString.of(bytesToHex(fileId));
                trailer.ID = [idHex, idHex];
            }

            const permissions = 0xFFFFFFFC;
            const ownerKey = computeOwnerKey(ownerPassword, userPassword);
            const encryptionKey = computeEncryptionKey(userPassword, ownerKey, permissions, fileId);
            const userKey = computeUserKey(encryptionKey, fileId);

            context.enumerateIndirectObjects().forEach(([ref, obj]) => {
                if (obj instanceof PDFLib.PDFDict) {
                    const f = obj.get(PDFLib.PDFName.of('Filter'));
                    if (f && f.asString() === '/Standard') return;
                }
                if (obj instanceof PDFLib.PDFRawStream) {
                    obj.contents = encryptObject(obj.contents, ref.objectNumber, ref.generationNumber || 0, encryptionKey);
                }
                encryptStringsInObject(obj, ref.objectNumber, ref.generationNumber || 0, encryptionKey, PDFLib);
            });

            const encryptDict = context.obj({
                Filter: PDFLib.PDFName.of('Standard'),
                V: PDFLib.PDFNumber.of(2), R: PDFLib.PDFNumber.of(3),
                Length: PDFLib.PDFNumber.of(128), P: PDFLib.PDFNumber.of(permissions),
                O: PDFLib.PDFHexString.of(bytesToHex(ownerKey)),
                U: PDFLib.PDFHexString.of(bytesToHex(userKey))
            });

            trailer.Encrypt = context.register(encryptDict);
            const encryptedBytes = await pdfDoc.save({ useObjectStreams: false });
            self.postMessage({ type: 'complete', result: encryptedBytes }, [encryptedBytes.buffer]);
        } catch (err) {
            self.postMessage({ type: 'error', error: err.message });
        }
    };
`;

export class ProtectPDFProcessor extends BaseProcessor<ProtectPDFOptions, ArrayBuffer> {
    async process(options: ProtectPDFOptions): Promise<ArrayBuffer> {
        this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang khởi tạo engine bảo vệ...' });
        const arrayBuffer = await readFileAsArrayBuffer(options.file);
        const libUrl = 'https://unpkg.com/pdf-lib@1.17.1/dist/pdf-lib.min.js';

        return new Promise((resolve, reject) => {
            const workerCode = GET_WORKER_CODE(libUrl);
            const blob = new Blob([workerCode], { type: 'application/javascript' });
            const worker = new Worker(URL.createObjectURL(blob));

            worker.onmessage = (e) => {
                if (e.data.type === 'complete') resolve(e.data.result);
                else if (e.data.type === 'error') reject(new Error(e.data.error));
                worker.terminate();
            };
            worker.onerror = (e) => { reject(new Error(e.message)); worker.terminate(); };
            worker.postMessage({ fileBuffer: arrayBuffer, userPassword: options.userPassword, ownerPassword: options.ownerPassword }, [arrayBuffer]);
        });
    }
}
