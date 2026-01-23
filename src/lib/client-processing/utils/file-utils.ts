export const FILE_SIZE_LIMITS = {
    image: 50 * 1024 * 1024,      // 50MB
    pdf: 100 * 1024 * 1024,       // 100MB
    excel: 50 * 1024 * 1024,      // 50MB
    word: 20 * 1024 * 1024,       // 20MB
    text: 10 * 1024 * 1024        // 10MB
};

export function validateFileSize(file: File, type: keyof typeof FILE_SIZE_LIMITS): void {
    if (file.size > FILE_SIZE_LIMITS[type]) {
        throw new Error(`File quá lớn. Tối đa: ${FILE_SIZE_LIMITS[type] / 1024 / 1024}MB`);
    }
}

export async function readFileAsArrayBuffer(file: File): Promise<ArrayBuffer> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(file);
    });
}

export async function readFileAsText(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsText(file);
    });
}

export async function readFileAsDataURL(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(file);
    });
}

export function downloadBlob(blob: Blob, filename: string): void {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();

    // ⚠️ CRITICAL: Cleanup to prevent memory leak
    setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, 100);
}

export function downloadArrayBuffer(buffer: ArrayBuffer, filename: string, mimeType: string): void {
    const blob = new Blob([buffer], { type: mimeType });
    downloadBlob(blob, filename);
}

export function downloadText(text: string, filename: string): void {
    const blob = new Blob([text], { type: 'text/plain' });
    downloadBlob(blob, filename);
}
