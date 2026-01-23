# 🚀 PERFORMANCE & OPTIMIZATION GUIDE

## 📦 1. BUNDLE SIZE & LAZY LOADING

### ⚠️ Vấn đề
```
pdfjs-dist:  ~500KB (gzipped)
xlsx:        ~400KB (gzipped)
pdf-lib:     ~200KB (gzipped)
mammoth:     ~150KB (gzipped)
jspdf:       ~100KB (gzipped)
────────────────────────────
TOTAL:       ~1.35MB (gzipped)
```

**Nếu load tất cả lúc đầu → First load RẤT CHẬM!**

### ✅ Giải pháp: Dynamic Import theo Tool

#### 1.1. Tách Chunks theo Category
**File:** `next.config.ts`

```typescript
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (!isServer) {
      config.optimization.splitChunks = {
        chunks: 'all',
        cacheGroups: {
          // PDF processing chunk
          pdfProcessing: {
            test: /[\\/]node_modules[\\/](pdf-lib|pdfjs-dist)[\\/]/,
            name: 'pdf-processing',
            priority: 10,
          },
          // Excel processing chunk
          excelProcessing: {
            test: /[\\/]node_modules[\\/](xlsx)[\\/]/,
            name: 'excel-processing',
            priority: 10,
          },
          // Word processing chunk
          wordProcessing: {
            test: /[\\/]node_modules[\\/](mammoth)[\\/]/,
            name: 'word-processing',
            priority: 10,
          },
          // Image processing chunk
          imageProcessing: {
            test: /[\\/]node_modules[\\/](browser-image-compression)[\\/]/,
            name: 'image-processing',
            priority: 10,
          },
        },
      };
    }
    return config;
  },
};
```

#### 1.2. Dynamic Import trong Tool Pages
**File:** `src/app/tools/pdf/merge-pdf/page.tsx`

```typescript
'use client';

import { useState } from 'react';
import dynamic from 'next/dynamic';

// ❌ BAD: Import trực tiếp
// import { PDFMergeProcessor } from '@/lib/client-processing/processors/pdf';

export default function MergePDFPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [processing, setProcessing] = useState(false);

  const handleMerge = async () => {
    setProcessing(true);

    try {
      // ✅ GOOD: Dynamic import chỉ khi cần
      const { PDFMergeProcessor } = await import(
        '@/lib/client-processing/processors/pdf'
      );

      const processor = new PDFMergeProcessor({
        onProgress: (progress) => {
          console.log(progress);
        }
      });

      const result = await processor.process({ files });
      
      // Download result
      const blob = new Blob([result], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'merged.pdf';
      a.click();
      
      // ⚠️ IMPORTANT: Cleanup!
      URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error(error);
    } finally {
      setProcessing(false);
    }
  };

  return (
    <div>
      {/* UI */}
    </div>
  );
}
```

#### 1.3. Processor Index với Lazy Exports
**File:** `src/lib/client-processing/processors/pdf/index.ts`

```typescript
// ❌ BAD: Export tất cả
// export * from './merge';
// export * from './split';

// ✅ GOOD: Named exports để tree-shaking
export { PDFMergeProcessor } from './merge';
export { PDFSplitProcessor } from './split';
export { PDFEditProcessor } from './edit';
export { PDFCompressProcessor } from './compress';
export { PDFToImageProcessor } from './to-image';
```

#### 1.4. Bundle Size Monitoring
**File:** `package.json`

```json
{
  "scripts": {
    "analyze": "ANALYZE=true next build",
    "build": "next build"
  },
  "devDependencies": {
    "@next/bundle-analyzer": "^14.0.0"
  }
}
```

**File:** `next.config.ts` (thêm)

```typescript
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer(nextConfig);
```

### 📊 Kết quả mong đợi:
```
Initial load:     ~200KB (chỉ core + UI)
PDF tool load:    +700KB (khi cần)
Excel tool load:  +400KB (khi cần)
Word tool load:   +150KB (khi cần)
Image tool load:  +100KB (khi cần)
```

---

## 🧹 2. MEMORY LEAK & CLEANUP

### ⚠️ Vấn đề
```
Sau 3-4 file PDF 100MB:
- Memory: 2GB → 8GB
- Chrome tab: CRASH 💥
- User: "Web bị lỗi!" 😡
```

### ✅ Giải pháp: Cleanup Checklist

#### 2.1. URL.revokeObjectURL
**File:** `src/lib/client-processing/utils/download.ts`

```typescript
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  
  // ✅ CRITICAL: Cleanup
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url); // Free memory!
  }, 100);
}

export function downloadArrayBuffer(
  buffer: ArrayBuffer, 
  filename: string, 
  mimeType: string
): void {
  const blob = new Blob([buffer], { type: mimeType });
  downloadBlob(blob, filename);
  
  // ✅ CRITICAL: Clear buffer reference
  buffer = null as any;
}
```

#### 2.2. Canvas Cleanup
**File:** `src/lib/client-processing/processors/image/resize.ts`

```typescript
export class ImageResizeProcessor extends BaseProcessor<ResizeOptions, Blob> {
  async process(options: ResizeOptions): Promise<Blob> {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    // ... processing ...
    
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), 'image/png');
    });
    
    // ✅ CRITICAL: Clear canvas
    canvas.width = 0;
    canvas.height = 0;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    return blob;
  }
}
```

#### 2.3. Worker Cleanup
**File:** `src/lib/client-processing/core/worker-pool.ts`

```typescript
export class WorkerPool {
  private workers: Worker[] = [];
  private activeJobs = 0;
  private lastCleanup = Date.now();
  
  async execute(task: any): Promise<any> {
    this.activeJobs++;
    
    try {
      const worker = this.getAvailableWorker();
      const result = await this.runTask(worker, task);
      return result;
    } finally {
      this.activeJobs--;
      
      // ✅ CRITICAL: Cleanup idle workers
      if (this.activeJobs === 0 && Date.now() - this.lastCleanup > 30000) {
        this.cleanup();
      }
    }
  }
  
  private cleanup() {
    // Terminate all workers
    this.workers.forEach(w => w.terminate());
    this.workers = [];
    this.lastCleanup = Date.now();
    
    // Force garbage collection (if available)
    if (global.gc) {
      global.gc();
    }
  }
  
  // Call this when user leaves page
  destroy() {
    this.cleanup();
  }
}
```

#### 2.4. Component Cleanup
**File:** `src/app/tools/pdf/merge-pdf/page.tsx`

```typescript
'use client';

import { useEffect, useRef } from 'react';

export default function MergePDFPage() {
  const workerPoolRef = useRef<WorkerPool | null>(null);
  
  useEffect(() => {
    // Cleanup on unmount
    return () => {
      if (workerPoolRef.current) {
        workerPoolRef.current.destroy();
        workerPoolRef.current = null;
      }
    };
  }, []);
  
  // ... rest of component
}
```

### 📋 Memory Cleanup Checklist
```typescript
// After processing, ALWAYS:
- [ ] URL.revokeObjectURL(url)
- [ ] canvas.width = 0; canvas.height = 0
- [ ] worker.terminate() (for large jobs)
- [ ] Set large variables to null
- [ ] Clear file input: input.value = ''
```

---

## 👷 3. WORKER POOL SIZE

### ⚠️ Vấn đề
```
User laptop: Core i3 (2 cores, 4 threads)
Your code: Spawn 8 workers
Result: Laptop FREEZE 🥶
```

### ✅ Giải pháp: Dynamic Worker Pool

**File:** `src/lib/client-processing/core/worker-pool.ts`

```typescript
export class WorkerPool {
  private workers: Worker[] = [];
  private maxWorkers: number;
  
  constructor(workerScript: string, maxWorkers?: number) {
    // ✅ SMART: Detect CPU cores
    const cpuCores = navigator.hardwareConcurrency || 4;
    
    // ✅ RULE: Max workers = cores - 1 (leave 1 for UI)
    // ✅ MIN: At least 1 worker
    // ✅ MAX: Cap at 4 for safety
    this.maxWorkers = maxWorkers || Math.min(
      Math.max(cpuCores - 1, 1),
      4
    );
    
    console.log(`[WorkerPool] CPU cores: ${cpuCores}, Workers: ${this.maxWorkers}`);
    
    // Create worker pool
    for (let i = 0; i < this.maxWorkers; i++) {
      const worker = new Worker(workerScript);
      this.workers.push(worker);
    }
  }
  
  // ... rest of implementation
}
```

### 📊 Worker Pool Rules
```typescript
CPU Cores | Workers | Reasoning
----------|---------|---------------------------
1-2       | 1       | Leave CPU for UI
3-4       | 2       | Balance processing & UI
5-8       | 4       | Cap at 4 for safety
9+        | 4       | Still cap at 4 (diminishing returns)
```

---

## 🛑 4. CANCEL / ABORT PROCESSING

### ⚠️ Vấn đề
```
User: Upload PDF 200MB
User: "Oh wait, wrong file!"
User: *clicks away*
Browser: *still processing* 😵
```

### ✅ Giải pháp: AbortController

#### 4.1. Update BaseProcessor
**File:** `src/lib/client-processing/core/base-processor.ts`

```typescript
export abstract class BaseProcessor<TInput, TOutput> {
  protected options: ProcessorOptions;
  protected abortController: AbortController;
  
  constructor(options: ProcessorOptions = {}) {
    this.options = options;
    this.abortController = new AbortController();
  }
  
  // ✅ NEW: Cancel method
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

#### 4.2. Use in Processor
**File:** `src/lib/client-processing/processors/pdf/merge.ts`

```typescript
export class PDFMergeProcessor extends BaseProcessor<MergePDFOptions, Uint8Array> {
  async process(options: MergePDFOptions): Promise<Uint8Array> {
    const mergedPdf = await PDFDocument.create();

    for (let i = 0; i < options.files.length; i++) {
      // ✅ Check if cancelled
      this.checkAborted();
      
      const file = options.files[i];
      this.updateProgress({
        stage: 'processing',
        progress: Math.round(((i + 1) / options.files.length) * 90),
        message: `Đang gộp file ${i + 1}/${options.files.length}`
      });

      const arrayBuffer = await readFileAsArrayBuffer(file);
      
      // ✅ Check again after async operation
      this.checkAborted();
      
      const pdf = await PDFDocument.load(arrayBuffer);
      const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
      
      copiedPages.forEach((page) => {
        mergedPdf.addPage(page);
      });
    }

    const pdfBytes = await mergedPdf.save();
    return pdfBytes;
  }
}
```

#### 4.3. UI with Cancel Button
**File:** `src/app/tools/pdf/merge-pdf/page.tsx`

```typescript
'use client';

import { useState, useRef } from 'react';

export default function MergePDFPage() {
  const [processing, setProcessing] = useState(false);
  const processorRef = useRef<PDFMergeProcessor | null>(null);

  const handleMerge = async () => {
    setProcessing(true);

    try {
      const { PDFMergeProcessor } = await import('@/lib/client-processing/processors/pdf');
      
      const processor = new PDFMergeProcessor({
        onProgress: (progress) => {
          console.log(progress);
        }
      });
      
      // ✅ Store reference for cancellation
      processorRef.current = processor;
      
      const result = await processor.process({ files });
      
      // ... download result
      
    } catch (error) {
      if (error.message === 'Processing cancelled') {
        console.log('User cancelled');
      } else {
        console.error(error);
      }
    } finally {
      setProcessing(false);
      processorRef.current = null;
    }
  };

  const handleCancel = () => {
    if (processorRef.current) {
      processorRef.current.cancel();
    }
  };

  return (
    <div>
      {processing && (
        <div>
          <ProcessingProgress {...progress} />
          
          {/* ✅ Cancel button */}
          <Button 
            onClick={handleCancel}
            variant="destructive"
          >
            Hủy xử lý
          </Button>
        </div>
      )}
    </div>
  );
}
```

---

## 📚 5. DOCUMENTATION STRUCTURE

### File Organization
```
docs/
├── MIGRATION-README.md              ⭐ START HERE
│   └── Index, quick start, navigation
│
├── migration-overview.md            📋 TIMELINE-HEAVY
│   └── 4-week timeline, checklists, strategy
│
├── migration-plan-detailed.md       💻 CODE-HEAVY (Day 1-2)
│   └── Full code for Text + Generator tools
│
├── migration-week1-detailed.md      💻 CODE-HEAVY (Day 3-5)
│   └── Full code for Image + PDF + Excel tools
│
└── performance-optimization.md      ⚡ THIS FILE
    └── Bundle size, memory, workers, cancel
```

### When to Read What
```
Before starting:
  → MIGRATION-README.md
  → migration-overview.md

Day 1-2:
  → migration-plan-detailed.md

Day 3-5:
  → migration-week1-detailed.md

Throughout:
  → performance-optimization.md (this file)
```

---

## ✅ FINAL CHECKLIST

### Performance
- [ ] Dynamic imports for all processors
- [ ] Bundle analyzer configured
- [ ] Chunks split by category
- [ ] Initial bundle < 300KB

### Memory
- [ ] URL.revokeObjectURL after download
- [ ] Canvas cleanup after processing
- [ ] Worker termination after large jobs
- [ ] Component cleanup on unmount

### Workers
- [ ] Worker pool size = cores - 1
- [ ] Min 1, max 4 workers
- [ ] Worker cleanup on idle

### UX
- [ ] Cancel button for all tools
- [ ] AbortController implemented
- [ ] Proper error messages
- [ ] Progress indicators

---

## 🎯 PERFORMANCE TARGETS

### Bundle Size
```
Initial load:     < 300KB ✅
PDF tool:         < 1MB   ✅
Excel tool:       < 700KB ✅
Image tool:       < 400KB ✅
```

### Memory Usage
```
Idle:             < 100MB ✅
Processing 10MB:  < 500MB ✅
Processing 50MB:  < 2GB   ✅
After cleanup:    < 200MB ✅
```

### Processing Speed
```
Image 5MB:        < 2s    ✅
PDF 10MB:         < 5s    ✅
Excel 5MB:        < 3s    ✅
```

---

**Last Updated:** 2026-01-23  
**Priority:** HIGH - Implement these BEFORE Week 2!
