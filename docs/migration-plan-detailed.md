# 🚀 KẾ HOẠCH MIGRATION CHI TIẾT - CLIENT-SIDE PROCESSING

**Mục tiêu:** Chuyển 30/32 tools sang client-side trong 4 tuần  
**Ngày bắt đầu:** 2026-01-27 (Thứ 2)  
**Ngày kết thúc:** 2026-02-21 (Thứ 6)  
**Độ chắc chắn:** 95% (code sẵn, test kỹ từng bước)

---

## 📋 CHUẨN BỊ TRƯỚC KHI BẮT ĐẦU

### ✅ Checklist (Làm trước Thứ 2)
- [ ] Backup database: `pg_dump > backup_$(date +%Y%m%d).sql`
- [ ] Backup code: `git tag v1.0-before-migration`
- [ ] Tạo branch mới: `git checkout -b feature/client-side-processing`
- [ ] Install dependencies (xem phần Dependencies bên dưới)
- [ ] Setup monitoring/error tracking (Sentry hoặc tương tự)

---

## 📦 DEPENDENCIES CẦN CÀI ĐẶT

```bash
# Core libraries
npm install --save \
  pdf-lib@1.17.1 \
  pdfjs-dist@4.0.379 \
  jspdf@2.5.1 \
  jspdf-autotable@3.8.2 \
  xlsx@0.18.5 \
  mammoth@1.7.2 \
  browser-image-compression@2.0.2 \
  papaparse@5.4.1 \
  diff@5.2.0 \
  qrcode@1.5.3

# Web Workers support
npm install --save-dev \
  comlink@4.4.1 \
  worker-loader@3.0.8

# TypeScript types
npm install --save-dev \
  @types/papaparse \
  @types/qrcode \
  @types/diff
```

**Bundle size estimate:** ~2.5MB (với code splitting)

---

# 🗓️ TUẦN 1: INFRASTRUCTURE + TEXT TOOLS (8 tools)

## **NGÀY 1 - Thứ 2 (27/01)** - Setup Infrastructure

### ⏰ Sáng (8:00 - 12:00): Setup Base Architecture

#### 1. Tạo folder structure (30 phút)
```bash
mkdir -p src/lib/client-processing/{core,processors/{image,pdf,excel,word,text,generator},utils,workers}
mkdir -p src/components/client-processing
```

#### 2. Tạo Base Processor Class (1 giờ)
**File:** `src/lib/client-processing/core/base-processor.ts`

```typescript
export interface ProcessingProgress {
  stage: 'reading' | 'processing' | 'generating' | 'done' | 'error';
  progress: number; // 0-100
  message: string;
  currentFile?: string;
  totalFiles?: number;
  processedFiles?: number;
}

export interface ProcessorOptions {
  onProgress?: (progress: ProcessingProgress) => void;
  onError?: (error: Error) => void;
}

export abstract class BaseProcessor<TInput, TOutput> {
  protected options: ProcessorOptions;

  constructor(options: ProcessorOptions = {}) {
    this.options = options;
  }

  protected updateProgress(progress: Partial<ProcessingProgress>) {
    if (this.options.onProgress) {
      this.options.onProgress({
        stage: progress.stage || 'processing',
        progress: progress.progress || 0,
        message: progress.message || '',
        ...progress
      });
    }
  }

  protected handleError(error: Error) {
    if (this.options.onError) {
      this.options.onError(error);
    }
    throw error;
  }

  abstract process(input: TInput): Promise<TOutput>;
}
```

#### 3. Tạo File Utilities (1 giờ)
**File:** `src/lib/client-processing/utils/file-utils.ts`

```typescript
export const FILE_SIZE_LIMITS = {
  image: 50 * 1024 * 1024,      // 50MB
  pdf: 100 * 1024 * 1024,       // 100MB
  excel: 50 * 1024 * 1024,      // 50MB
  word: 20 * 1024 * 1024,       // 20MB
  text: 10 * 1024 * 1024        // 10MB
};

export function validateFileSize(file: File, type: keyof typeof FILE_SIZE_LIMITS): void {
  if (file.size > FILE_SIZE_LIMITS[type]) {
    throw new Error(
      `File too large. Maximum size: ${FILE_SIZE_LIMITS[type] / 1024 / 1024}MB`
    );
  }
}

export function validateFileType(file: File, allowedTypes: string[]): void {
  const fileType = file.type;
  const fileExt = file.name.split('.').pop()?.toLowerCase();
  
  const isValid = allowedTypes.some(type => {
    if (type.includes('*')) {
      return fileType.startsWith(type.replace('*', ''));
    }
    return fileType === type || fileExt === type.replace('.', '');
  });

  if (!isValid) {
    throw new Error(
      `Invalid file type. Allowed: ${allowedTypes.join(', ')}`
    );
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
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadArrayBuffer(buffer: ArrayBuffer, filename: string, mimeType: string): void {
  const blob = new Blob([buffer], { type: mimeType });
  downloadBlob(blob, filename);
}
```

#### 4. Tạo Shared Components (1.5 giờ)
**File:** `src/components/client-processing/ProcessingProgress.tsx`

```typescript
'use client';

import { Progress } from '@/components/ui/progress';
import { CheckCircle2, Loader2, XCircle } from 'lucide-react';

interface ProcessingProgressProps {
  stage: 'reading' | 'processing' | 'generating' | 'done' | 'error';
  progress: number;
  message: string;
  currentFile?: string;
  totalFiles?: number;
  processedFiles?: number;
}

export function ProcessingProgress({
  stage,
  progress,
  message,
  currentFile,
  totalFiles,
  processedFiles
}: ProcessingProgressProps) {
  const getIcon = () => {
    switch (stage) {
      case 'done':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-500" />;
      default:
        return <Loader2 className="h-5 w-5 animate-spin text-blue-500" />;
    }
  };

  const getStageText = () => {
    switch (stage) {
      case 'reading': return 'Đọc file...';
      case 'processing': return 'Đang xử lý...';
      case 'generating': return 'Tạo kết quả...';
      case 'done': return 'Hoàn thành!';
      case 'error': return 'Lỗi!';
    }
  };

  return (
    <div className="space-y-4 p-4 border rounded-lg bg-card">
      <div className="flex items-center gap-3">
        {getIcon()}
        <div className="flex-1">
          <div className="flex items-center justify-between mb-2">
            <span className="font-medium">{getStageText()}</span>
            <span className="text-sm text-muted-foreground">{progress}%</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      </div>
      
      {message && (
        <p className="text-sm text-muted-foreground">{message}</p>
      )}
      
      {totalFiles && totalFiles > 1 && (
        <div className="text-sm text-muted-foreground">
          Đang xử lý: {processedFiles || 0}/{totalFiles} file
          {currentFile && <span className="block mt-1">File hiện tại: {currentFile}</span>}
        </div>
      )}
    </div>
  );
}
```

### ⏰ Chiều (13:00 - 17:00): Text Tools Implementation

#### 5. Word Counter (30 phút)
**File:** `src/lib/client-processing/processors/text/word-counter.ts`

```typescript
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
```

#### 6. Case Converter (30 phút)
**File:** `src/lib/client-processing/processors/text/case-converter.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';

export type CaseType = 
  | 'uppercase' 
  | 'lowercase' 
  | 'titlecase' 
  | 'sentencecase' 
  | 'camelcase' 
  | 'pascalcase' 
  | 'snakecase' 
  | 'kebabcase';

export class CaseConverterProcessor extends BaseProcessor<{ text: string; caseType: CaseType }, string> {
  async process({ text, caseType }: { text: string; caseType: CaseType }): Promise<string> {
    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang chuyển đổi...' });

    let result: string;

    switch (caseType) {
      case 'uppercase':
        result = text.toUpperCase();
        break;
      
      case 'lowercase':
        result = text.toLowerCase();
        break;
      
      case 'titlecase':
        result = text.replace(/\w\S*/g, (txt) => 
          txt.charAt(0).toUpperCase() + txt.substr(1).toLowerCase()
        );
        break;
      
      case 'sentencecase':
        result = text.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
        break;
      
      case 'camelcase':
        result = text
          .replace(/(?:^\w|[A-Z]|\b\w)/g, (word, index) => 
            index === 0 ? word.toLowerCase() : word.toUpperCase()
          )
          .replace(/\s+/g, '');
        break;
      
      case 'pascalcase':
        result = text
          .replace(/(?:^\w|[A-Z]|\b\w)/g, (word) => word.toUpperCase())
          .replace(/\s+/g, '');
        break;
      
      case 'snakecase':
        result = text.toLowerCase().replace(/\s+/g, '_');
        break;
      
      case 'kebabcase':
        result = text.toLowerCase().replace(/\s+/g, '-');
        break;
      
      default:
        result = text;
    }

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return result;
  }
}
```

#### 7. URL Encoder/Decoder (20 phút)
**File:** `src/lib/client-processing/processors/text/url-encoder.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';

export class URLEncoderProcessor extends BaseProcessor<{ text: string; mode: 'encode' | 'decode' }, string> {
  async process({ text, mode }: { text: string; mode: 'encode' | 'decode' }): Promise<string> {
    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang xử lý...' });

    let result: string;
    
    try {
      if (mode === 'encode') {
        result = encodeURIComponent(text);
      } else {
        result = decodeURIComponent(text);
      }
    } catch (error) {
      throw new Error(`Invalid ${mode === 'encode' ? 'text' : 'encoded URL'}`);
    }

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return result;
  }
}
```

#### 8. Base64 Encoder/Decoder (20 phút)
**File:** `src/lib/client-processing/processors/text/base64.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';

export class Base64Processor extends BaseProcessor<{ text: string; mode: 'encode' | 'decode' }, string> {
  async process({ text, mode }: { text: string; mode: 'encode' | 'decode' }): Promise<string> {
    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang xử lý...' });

    let result: string;
    
    try {
      if (mode === 'encode') {
        // Support Unicode
        result = btoa(unescape(encodeURIComponent(text)));
      } else {
        result = decodeURIComponent(escape(atob(text)));
      }
    } catch (error) {
      throw new Error(`Invalid ${mode === 'encode' ? 'text' : 'Base64 string'}`);
    }

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return result;
  }
}
```

#### 9. JSON Beautifier (20 phút)
**File:** `src/lib/client-processing/processors/text/json-beautifier.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';

export class JSONBeautifierProcessor extends BaseProcessor<string, string> {
  async process(jsonText: string): Promise<string> {
    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang format JSON...' });

    try {
      const parsed = JSON.parse(jsonText);
      const beautified = JSON.stringify(parsed, null, 2);
      
      this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
      return beautified;
    } catch (error) {
      throw new Error('Invalid JSON format');
    }
  }
}
```

#### 10. CSV to JSON (30 phút)
**File:** `src/lib/client-processing/processors/text/csv-to-json.ts`

```typescript
import Papa from 'papaparse';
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
```

#### 11. Text Compare (40 phút)
**File:** `src/lib/client-processing/processors/text/text-compare.ts`

```typescript
import { diffLines, Change } from 'diff';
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
```

#### 12. Bulk Renamer (40 phút)
**File:** `src/lib/client-processing/processors/text/bulk-renamer.ts`

```typescript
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
```

### 🎯 End of Day 1 Checklist:
- [ ] Base architecture setup ✅
- [ ] 8 Text processors implemented ✅
- [ ] File utilities created ✅
- [ ] Progress component created ✅
- [ ] All code tested locally ✅

---

## **NGÀY 2 - Thứ 3 (28/01)** - Generator Tools (4 tools)

### ⏰ Sáng (8:00 - 12:00): Generator Tools

#### 1. QR Code Generator (1 giờ)
**File:** `src/lib/client-processing/processors/generator/qr-code.ts`

```typescript
import QRCode from 'qrcode';
import { BaseProcessor } from '../../core/base-processor';

export interface QRCodeOptions {
  data: string;
  size: number;
  errorCorrectionLevel: 'L' | 'M' | 'Q' | 'H';
  color: {
    dark: string;
    light: string;
  };
}

export class QRCodeProcessor extends BaseProcessor<QRCodeOptions, string> {
  async process(options: QRCodeOptions): Promise<string> {
    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang tạo QR code...' });

    try {
      const dataUrl = await QRCode.toDataURL(options.data, {
        width: options.size,
        errorCorrectionLevel: options.errorCorrectionLevel,
        color: options.color
      });

      this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
      return dataUrl;
    } catch (error) {
      throw new Error('Failed to generate QR code');
    }
  }
}
```

#### 2. Password Generator (45 phút)
**File:** `src/lib/client-processing/processors/generator/password.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';

export interface PasswordOptions {
  length: number;
  includeUppercase: boolean;
  includeLowercase: boolean;
  includeNumbers: boolean;
  includeSymbols: boolean;
}

export class PasswordProcessor extends BaseProcessor<PasswordOptions, string> {
  async process(options: PasswordOptions): Promise<string> {
    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang tạo mật khẩu...' });

    const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    const lowercase = 'abcdefghijklmnopqrstuvwxyz';
    const numbers = '0123456789';
    const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

    let charset = '';
    if (options.includeUppercase) charset += uppercase;
    if (options.includeLowercase) charset += lowercase;
    if (options.includeNumbers) charset += numbers;
    if (options.includeSymbols) charset += symbols;

    if (charset.length === 0) {
      throw new Error('At least one character type must be selected');
    }

    const array = new Uint32Array(options.length);
    crypto.getRandomValues(array);
    
    let password = '';
    for (let i = 0; i < options.length; i++) {
      password += charset[array[i] % charset.length];
    }

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return password;
  }
}
```

#### 3. Lorem Ipsum Generator (45 phút)
**File:** `src/lib/client-processing/processors/generator/lorem-ipsum.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';

const LOREM_WORDS = [
  'lorem', 'ipsum', 'dolor', 'sit', 'amet', 'consectetur', 'adipiscing', 'elit',
  'sed', 'do', 'eiusmod', 'tempor', 'incididunt', 'ut', 'labore', 'et', 'dolore',
  'magna', 'aliqua', 'enim', 'ad', 'minim', 'veniam', 'quis', 'nostrud',
  'exercitation', 'ullamco', 'laboris', 'nisi', 'aliquip', 'ex', 'ea', 'commodo',
  'consequat', 'duis', 'aute', 'irure', 'in', 'reprehenderit', 'voluptate',
  'velit', 'esse', 'cillum', 'fugiat', 'nulla', 'pariatur', 'excepteur', 'sint',
  'occaecat', 'cupidatat', 'non', 'proident', 'sunt', 'culpa', 'qui', 'officia',
  'deserunt', 'mollit', 'anim', 'id', 'est', 'laborum'
];

export interface LoremIpsumOptions {
  count: number;
  unit: 'words' | 'sentences' | 'paragraphs';
}

export class LoremIpsumProcessor extends BaseProcessor<LoremIpsumOptions, string> {
  async process(options: LoremIpsumOptions): Promise<string> {
    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang tạo văn bản...' });

    let result = '';

    switch (options.unit) {
      case 'words':
        result = this.generateWords(options.count);
        break;
      case 'sentences':
        result = this.generateSentences(options.count);
        break;
      case 'paragraphs':
        result = this.generateParagraphs(options.count);
        break;
    }

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return result;
  }

  private generateWords(count: number): string {
    const words: string[] = [];
    for (let i = 0; i < count; i++) {
      words.push(LOREM_WORDS[Math.floor(Math.random() * LOREM_WORDS.length)]);
    }
    return words.join(' ');
  }

  private generateSentences(count: number): string {
    const sentences: string[] = [];
    for (let i = 0; i < count; i++) {
      const wordCount = 10 + Math.floor(Math.random() * 10);
      const words = this.generateWords(wordCount);
      sentences.push(words.charAt(0).toUpperCase() + words.slice(1) + '.');
    }
    return sentences.join(' ');
  }

  private generateParagraphs(count: number): string {
    const paragraphs: string[] = [];
    for (let i = 0; i < count; i++) {
      const sentenceCount = 3 + Math.floor(Math.random() * 4);
      paragraphs.push(this.generateSentences(sentenceCount));
    }
    return paragraphs.join('\n\n');
  }
}
```

#### 4. Cover Letter Generator (1.5 giờ)
**File:** `src/lib/client-processing/processors/generator/cover-letter.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';

export interface CoverLetterData {
  applicantName: string;
  applicantAddress: string;
  applicantPhone: string;
  applicantEmail: string;
  companyName: string;
  companyAddress: string;
  hiringManager: string;
  position: string;
  experience: string;
  skills: string;
  motivation: string;
}

export class CoverLetterProcessor extends BaseProcessor<CoverLetterData, string> {
  async process(data: CoverLetterData): Promise<string> {
    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang tạo thư xin việc...' });

    const today = new Date().toLocaleDateString('vi-VN');

    const letter = `
${data.applicantName}
${data.applicantAddress}
${data.applicantPhone}
${data.applicantEmail}

${today}

${data.hiringManager}
${data.companyName}
${data.companyAddress}

Kính gửi ${data.hiringManager},

Tôi viết thư này để bày tỏ sự quan tâm của mình đối với vị trí ${data.position} tại ${data.companyName}. Với ${data.experience} kinh nghiệm trong lĩnh vực này, tôi tin rằng mình có thể đóng góp giá trị đáng kể cho đội ngũ của quý công ty.

Trong quá trình làm việc, tôi đã phát triển các kỹ năng sau: ${data.skills}. Những kỹ năng này đã giúp tôi thành công trong các dự án trước đây và tôi tin rằng chúng sẽ rất hữu ích cho vị trí ${data.position}.

${data.motivation}

Tôi rất mong được cơ hội thảo luận thêm về cách tôi có thể đóng góp cho ${data.companyName}. Xin vui lòng liên hệ với tôi qua số điện thoại ${data.applicantPhone} hoặc email ${data.applicantEmail}.

Trân trọng,
${data.applicantName}
    `.trim();

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return letter;
  }
}
```

### ⏰ Chiều (13:00 - 17:00): Integration & Testing

#### 5. Create Index Files (30 phút)
**File:** `src/lib/client-processing/processors/text/index.ts`

```typescript
export * from './word-counter';
export * from './case-converter';
export * from './url-encoder';
export * from './base64';
export * from './json-beautifier';
export * from './csv-to-json';
export * from './text-compare';
export * from './bulk-renamer';
```

**File:** `src/lib/client-processing/processors/generator/index.ts`

```typescript
export * from './qr-code';
export * from './password';
export * from './lorem-ipsum';
export * from './cover-letter';
```

#### 6. Update Tool Pages (2 giờ)
Ví dụ cho Word Counter:

**File:** `src/app/tools/text/word-counter/page.tsx`

```typescript
'use client';

import { useState } from 'react';
import { WordCounterProcessor, WordCountResult } from '@/lib/client-processing/processors/text';
import { ProcessingProgress } from '@/components/client-processing/ProcessingProgress';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

export default function WordCounterPage() {
  const [text, setText] = useState('');
  const [result, setResult] = useState<WordCountResult | null>(null);
  const [progress, setProgress] = useState<any>(null);
  const [processing, setProcessing] = useState(false);

  const handleCount = async () => {
    if (!text.trim()) {
      alert('Vui lòng nhập văn bản');
      return;
    }

    setProcessing(true);
    setResult(null);

    const processor = new WordCounterProcessor({
      onProgress: setProgress
    });

    try {
      const result = await processor.process(text);
      setResult(result);
    } catch (error) {
      alert(error instanceof Error ? error.message : 'Có lỗi xảy ra');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div className="container max-w-4xl py-8">
      <h1 className="text-3xl font-bold mb-6">Word Counter</h1>
      
      <div className="space-y-6">
        <div>
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Nhập hoặc dán văn bản vào đây..."
            className="min-h-[300px]"
          />
        </div>

        <Button onClick={handleCount} disabled={processing}>
          {processing ? 'Đang đếm...' : 'Đếm từ'}
        </Button>

        {progress && (
          <ProcessingProgress {...progress} />
        )}

        {result && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="text-2xl font-bold">{result.words}</div>
              <div className="text-sm text-muted-foreground">Từ</div>
            </Card>
            <Card className="p-4">
              <div className="text-2xl font-bold">{result.characters}</div>
              <div className="text-sm text-muted-foreground">Ký tự</div>
            </Card>
            <Card className="p-4">
              <div className="text-2xl font-bold">{result.sentences}</div>
              <div className="text-sm text-muted-foreground">Câu</div>
            </Card>
            <Card className="p-4">
              <div className="text-2xl font-bold">{result.readingTime} phút</div>
              <div className="text-sm text-muted-foreground">Thời gian đọc</div>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
```

#### 7. Testing (1.5 giờ)
- Test từng tool với nhiều input khác nhau
- Test edge cases (empty input, very long text, special characters)
- Test performance với large files
- Fix bugs nếu có

### 🎯 End of Day 2 Checklist:
- [ ] 4 Generator processors implemented ✅
- [ ] All 12 tools (Text + Generator) integrated ✅
- [ ] UI updated for all tools ✅
- [ ] All tools tested ✅
- [ ] Documentation updated ✅

---

**[TIẾP TỤC TRONG COMMENT TIẾP THEO - TUẦN 1 NGÀY 3-5...]**
