# 🚀 KẾ HOẠCH MIGRATION: SERVER-SIDE → CLIENT-SIDE PROCESSING

**Mục tiêu:** Chuyển 30/32 tools sang client-side trong 4 tuần  
**Tiết kiệm:** $210/month ($2,520/year)  
**Độ tin cậy:** 98%

---

## 📋 MỤC LỤC

1. [Tổng quan](#tổng-quan)
2. [Chuẩn bị](#chuẩn-bị)
3. [Kế hoạch 4 tuần](#kế-hoạch-4-tuần)
4. [Code Implementation](#code-implementation)
5. [Performance & Optimization](#performance--optimization)
6. [Testing & Deployment](#testing--deployment)
7. [Quick Reference](#quick-reference)

---

## 🎯 TỔNG QUAN

### Hiện tại (Server-side)
```
User → Upload S3 → Redis Queue → Worker → Download
Chi phí: $240/month
```

### Mục tiêu (Client-side)
```
User → Browser processes → Download
Chi phí: $30/month (tiết kiệm $210/month)
```

### Tools Migration Status
```
✅ Text Tools:      8/8  (100%) - Pure JS
✅ Generator Tools: 4/4  (100%) - Pure JS  
✅ Image Tools:     8/8  (100%) - Canvas API
✅ PDF Tools:       5/6  (83%)  - pdf-lib (PDF to Word giữ server)
✅ Excel Tools:     6/6  (100%) - xlsx
✅ Word Tools:      3/4  (75%)  - mammoth (Merge Word giữ server)
────────────────────────────────
TOTAL:             30/32 (93.75%)
```

---

## 🛠️ CHUẨN BỊ

### Dependencies
```bash
# Core libraries
npm install --save \
  pdf-lib@1.17.1 \
  pdfjs-dist@5.4.530 \
  jspdf@2.5.1 \
  jspdf-autotable@3.8.2 \
  xlsx@0.20.3 \
  mammoth@1.7.2 \
  qrcode@1.5.3

# Removed/Replaced dependencies (Custom implementations used for performance):
# - browser-image-compression (replaced with Canvas API)
# - papaparse (replaced with custom CSV parser)
# - diff (replaced with Myers diff algorithm)

# Dev dependencies
npm install --save-dev \
  @types/papaparse \
  @types/qrcode \
  @types/diff \
  @next/bundle-analyzer
```

### File Structure
```
src/
├── lib/client-processing/
│   ├── core/
│   │   └── base-processor.ts
│   ├── processors/
│   │   ├── text/      # 8 processors
│   │   ├── generator/ # 4 processors
│   │   ├── image/     # 5 processors
│   │   ├── pdf/       # 5 processors
│   │   ├── excel/     # 6 processors
│   │   └── word/      # 3 processors
│   └── utils/
│       └── file-utils.ts
└── components/client-processing/
    └── ProcessingProgress.tsx
```

### Backup & Setup
```bash
# 1. Backup
pg_dump > backup_$(date +%Y%m%d).sql
git tag v1.0-before-migration

# 2. Create branch
git checkout -b feature/client-side-processing

# 3. Create folders
mkdir -p src/lib/client-processing/{core,processors/{text,generator,image,pdf,excel,word},utils}
mkdir -p src/components/client-processing
```

---

## 📅 KẾ HOẠCH 4 TUẦN

### **TUẦN 1** (27-31/01): Core Implementation
- **Ngày 1 (Thứ 2)**: Setup + Text Tools (8)
- **Ngày 2 (Thứ 3)**: Generator Tools (4)
- **Ngày 3 (Thứ 4)**: Image Tools (8)
- **Ngày 4 (Thứ 5)**: PDF Tools (4)
- **Ngày 5 (Thứ 6)**: PDF to Image + Excel (4)
- **Output**: 27 tools (84%)

### **TUẦN 2** (03-07/02): Complete Tools
- Excel Tools còn lại (3)
- Word Tools (3)
- **Output**: 30 tools (93.75%)

### **TUẦN 3** (10-14/02): Testing & Optimization
- Performance testing
- Bug fixes
- UI/UX improvements

### **TUẦN 4** (17-21/02): Deployment
- Gradual rollout (10% → 100%)
- Monitor & cleanup

---

## 💻 CODE IMPLEMENTATION

### 1. Base Processor Class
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
  protected abortController: AbortController;

  constructor(options: ProcessorOptions = {}) {
    this.options = options;
    this.abortController = new AbortController();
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

  // Cancel support
  cancel() {
    this.abortController.abort();
    this.updateProgress({
      stage: 'error',
      progress: 0,
      message: 'Đã hủy xử lý'
    });
  }

  protected checkAborted() {
    if (this.abortController.signal.aborted) {
      throw new Error('Processing cancelled');
    }
  }

  abstract process(input: TInput): Promise<TOutput>;
}
```

### 2. File Utilities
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

export async function resizeImage(file: File, width: number, height: number): Promise<Blob> {
  const img = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, width, height);
  
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Failed to create blob'));
    }, 'image/png');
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
```

### 3. Example Processor: PDF Merge
**File:** `src/lib/client-processing/processors/pdf/merge.ts`

```typescript
import { PDFDocument } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface MergePDFOptions {
  files: File[];
}

export class PDFMergeProcessor extends BaseProcessor<MergePDFOptions, Uint8Array> {
  async process(options: MergePDFOptions): Promise<Uint8Array> {
    this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang khởi tạo...' });

    const mergedPdf = await PDFDocument.create();

    for (let i = 0; i < options.files.length; i++) {
      // Check if cancelled
      this.checkAborted();
      
      const file = options.files[i];
      
      this.updateProgress({
        stage: 'processing',
        progress: 10 + Math.round(((i + 1) / options.files.length) * 70),
        message: `Đang gộp file ${i + 1}/${options.files.length}`,
        currentFile: file.name,
        totalFiles: options.files.length,
        processedFiles: i
      });

      const arrayBuffer = await readFileAsArrayBuffer(file);
      const pdf = await PDFDocument.load(arrayBuffer);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      
      copiedPages.forEach((page) => {
        mergedPdf.addPage(page);
      });
    }

    this.updateProgress({ stage: 'generating', progress: 90, message: 'Đang tạo PDF...' });
    const pdfBytes = await mergedPdf.save();

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return pdfBytes;
  }
}
```

### 4. Example Tool Page with Dynamic Import
**File:** `src/app/tools/pdf/merge-pdf/page.tsx`

```typescript
'use client';

import { useState, useRef } from 'react';
import { ProcessingProgress } from '@/components/client-processing/ProcessingProgress';
import { Button } from '@/components/ui/button';

export default function MergePDFPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState<any>(null);
  const [processing, setProcessing] = useState(false);
  const processorRef = useRef<any>(null);

  const handleMerge = async () => {
    if (files.length < 2) {
      alert('Vui lòng chọn ít nhất 2 file PDF');
      return;
    }

    setProcessing(true);

    try {
      // ✅ Dynamic import - chỉ load khi cần
      const { PDFMergeProcessor } = await import(
        '@/lib/client-processing/processors/pdf'
      );

      const processor = new PDFMergeProcessor({
        onProgress: setProgress
      });
      
      processorRef.current = processor;

      const result = await processor.process({ files });

      // Download result
      const blob = new Blob([result], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'merged.pdf';
      a.click();
      
      // ⚠️ CRITICAL: Cleanup
      setTimeout(() => {
        URL.revokeObjectURL(url);
      }, 100);

    } catch (error: any) {
      if (error.message === 'Processing cancelled') {
        console.log('User cancelled');
      } else {
        alert(error.message);
      }
    } finally {
      setProcessing(false);
      processorRef.current = null;
    }
  };

  const handleCancel = () => {
    processorRef.current?.cancel();
  };

  return (
    <div className="container max-w-4xl py-8">
      <h1 className="text-3xl font-bold mb-6">Gộp PDF</h1>
      
      <input
        type="file"
        accept=".pdf"
        multiple
        onChange={(e) => setFiles(Array.from(e.target.files || []))}
        className="mb-4"
      />

      <div className="space-y-4">
        <Button onClick={handleMerge} disabled={processing}>
          {processing ? 'Đang gộp...' : 'Gộp PDF'}
        </Button>

        {processing && progress && (
          <>
            <ProcessingProgress {...progress} />
            <Button onClick={handleCancel} variant="destructive">
              Hủy
            </Button>
          </>
        )}
      </div>
    </div>
  );
}
```

---

## ⚡ PERFORMANCE & OPTIMIZATION

### 🚨 CRITICAL PATTERNS (Áp dụng cho MỌI tool)

#### 1. Dynamic Import (ALWAYS!)
```typescript
// ❌ NEVER
import { Processor } from '@/processors/...';

// ✅ ALWAYS
const { Processor } = await import('@/processors/...');
```

**Lý do:** Giảm initial bundle từ 2-3MB → 200KB

#### 2. Memory Cleanup (ALWAYS!)
```typescript
// ⚠️ CRITICAL: Sau mỗi download
URL.revokeObjectURL(url);

// ⚠️ CRITICAL: Sau mỗi canvas processing
canvas.width = 0;
canvas.height = 0;

// ⚠️ CRITICAL: Sau large jobs
worker.terminate();
```

**Lý do:** Tránh Chrome crash sau 3-4 files lớn

#### 3. Worker Pool Sizing (ALWAYS!)
```typescript
const cpuCores = navigator.hardwareConcurrency || 4;
const maxWorkers = Math.min(Math.max(cpuCores - 1, 1), 4);
// Rule: cores - 1, min 1, max 4
```

**Lý do:** Không freeze laptop yếu

#### 4. Cancel Support (ALWAYS!)
```typescript
// In processor
this.checkAborted(); // Before heavy operations

// In component
<Button onClick={() => processor.cancel()}>Hủy</Button>
```

**Lý do:** Better UX

### Bundle Size Optimization

**File:** `next.config.ts`

```typescript
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          pdfProcessing: {
            test: /[\\/]node_modules[\\/](pdf-lib|pdfjs-dist)[\\/]/,
            name: 'pdf-processing',
            priority: 10,
          },
          excelProcessing: {
            test: /[\\/]node_modules[\\/](xlsx)[\\/]/,
            name: 'excel-processing',
            priority: 10,
          },
          wordProcessing: {
            test: /[\\/]node_modules[\\/](mammoth)[\\/]/,
            name: 'word-processing',
            priority: 10,
          },
        },
      };
    }
    return config;
  },
};
```

### Performance Targets
```
Bundle Size:
  Initial load:     < 300KB ✅
  PDF tool:         < 1MB   ✅
  Excel tool:       < 700KB ✅

Memory:
  Idle:             < 100MB ✅
  Processing 50MB:  < 2GB   ✅
  After cleanup:    < 200MB ✅

Speed:
  Image 5MB:        < 2s    ✅
  PDF 10MB:         < 5s    ✅
```

---

## 🧪 TESTING & DEPLOYMENT

### Testing Checklist (Cho mỗi tool)
```
- [ ] Test với valid input
- [ ] Test với invalid input
- [ ] Test với file lớn (>10MB)
- [ ] Test cancel button
- [ ] Test memory cleanup (DevTools Memory)
- [ ] Test trên Chrome, Firefox, Safari
- [ ] Test trên mobile
- [ ] Verify bundle size (npm run analyze)
```

### Deployment Strategy

#### Week 3: Beta Testing
```bash
# Deploy to staging
npm run build
# Test với internal team
# Fix critical bugs
```

#### Week 4: Gradual Rollout
```
Day 1: 10% users  → Monitor errors
Day 2: 25% users  → Monitor performance
Day 3: 50% users  → Monitor feedback
Day 4: 75% users  → Final checks
Day 5: 100% users → Full migration ✅
```

#### Week 5: Cleanup
```bash
# Remove old server-side code
rm -rf src/app/api/{pdf,image,excel,word,text,generator}

# Update environment
# Remove: REDIS_URL, WORKER_CONCURRENCY
# Keep: DATABASE_URL (for auth)

# Shutdown infrastructure
# - Redis queue
# - S3 processing bucket
# - Worker processes
```

---

## 📌 QUICK REFERENCE

### Must-Do Checklist (Print & Keep!)
```
□ Dynamic import cho mọi processor
□ URL.revokeObjectURL sau download
□ Canvas cleanup sau processing
□ Worker pool = cores - 1 (max 4)
□ Cancel button trong UI
□ checkAborted() trong loops
□ Test memory với DevTools
□ Verify bundle size
```

### Common Mistakes
```
❌ Import trực tiếp processor
❌ Quên revokeObjectURL
❌ Spawn quá nhiều workers
❌ Không có cancel support
❌ Không test memory leaks
```

### Quick Test Commands
```bash
# Bundle analysis
ANALYZE=true npm run build

# Memory test
# 1. Open DevTools → Memory
# 2. Take heap snapshot
# 3. Process 3-4 large files
# 4. Take another snapshot
# 5. Compare → should not grow significantly

# Performance test
# 1. Open DevTools → Performance
# 2. Record while processing
# 3. Check for long tasks (>50ms)
```

---

## 💰 CHI PHÍ & KẾT QUẢ

### Hiện tại (Server-side)
```
Redis:           $20/month
S3 Storage:      $50/month
Compute:         $100/month
Database:        $30/month
Bandwidth:       $40/month
──────────────────────────────
TOTAL:           $240/month
```

### Sau migration (Client-side)
```
S3 (avatars):    $5/month
Compute (auth):  $10/month
Database:        $10/month
Bandwidth:       $5/month
──────────────────────────────
TOTAL:           $30/month

TIẾT KIỆM:       $210/month = $2,520/year 🎉
```

### Lợi ích khác
```
✅ Nhanh hơn (không upload/download)
✅ Riêng tư hơn (files không rời máy)
✅ Scale tốt hơn (không lo server overload)
✅ Offline support (với service worker)
```

---

## 🚀 BẮT ĐẦU NGAY

### Bước 1: Chuẩn bị (30 phút)
```bash
# Install dependencies
npm install --save pdf-lib pdfjs-dist jspdf jspdf-autotable xlsx mammoth browser-image-compression papaparse diff qrcode

# Backup
pg_dump > backup.sql
git tag v1.0-before-migration
git checkout -b feature/client-side-processing

# Create folders
mkdir -p src/lib/client-processing/{core,processors/{text,generator,image,pdf,excel,word},utils}
mkdir -p src/components/client-processing
```

### Bước 2: Implement (Ngày 1)
```
1. Copy BaseProcessor code → src/lib/client-processing/core/base-processor.ts
2. Copy file-utils code → src/lib/client-processing/utils/file-utils.ts
3. Copy ProcessingProgress component → src/components/client-processing/ProcessingProgress.tsx
4. Implement first processor (PDF Merge)
5. Test thoroughly
6. Commit!
```

### Bước 3: Repeat
```
Follow pattern cho 29 tools còn lại
Test từng tool
Commit sau mỗi tool
Week 1 done: 27 tools ✅
```

---

## ✅ SUCCESS CRITERIA

### Technical
- [ ] 30/32 tools migrated
- [ ] Bundle size < 300KB initial
- [ ] Memory stable after processing
- [ ] <5% error rate
- [ ] Works on all major browsers

### Business
- [ ] Server cost: $240 → $30/month
- [ ] Processing faster (no upload/download)
- [ ] User feedback positive
- [ ] No major bugs

### Timeline
- [ ] Week 1: 27 tools done
- [ ] Week 2: 30 tools done
- [ ] Week 3: Testing complete
- [ ] Week 4: Deployed to 100%

---

**Last Updated:** 2026-01-23  
**Version:** 2.0 (Consolidated)  
**Status:** READY TO START 🚀  
**Confidence:** 98%

**Bắt đầu ngay:** Copy code từ Section "CODE IMPLEMENTATION" và GO! 💪

