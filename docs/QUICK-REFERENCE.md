# ⚡ QUICK REFERENCE - CRITICAL PATTERNS

## 🚨 MUST-DO PATTERNS (Copy-paste vào mọi tool)

### 1. Dynamic Import (ALWAYS!)
```typescript
// ❌ NEVER do this
import { PDFMergeProcessor } from '@/lib/client-processing/processors/pdf';

// ✅ ALWAYS do this
const handleProcess = async () => {
  const { PDFMergeProcessor } = await import(
    '@/lib/client-processing/processors/pdf'
  );
  // ... use processor
};
```

### 2. Memory Cleanup (ALWAYS!)
```typescript
const handleDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  
  // ✅ CRITICAL: Cleanup
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url); // ← NEVER FORGET THIS!
  }, 100);
};
```

### 3. Worker Pool Size (ALWAYS!)
```typescript
const cpuCores = navigator.hardwareConcurrency || 4;
const maxWorkers = Math.min(Math.max(cpuCores - 1, 1), 4);
// Rule: cores - 1, min 1, max 4
```

### 4. Cancel Support (ALWAYS!)
```typescript
export class MyProcessor extends BaseProcessor {
  async process(input) {
    for (let i = 0; i < items.length; i++) {
      this.checkAborted(); // ← Check before heavy operation
      // ... process item
    }
  }
}
```

---

## 📦 Bundle Size Checklist

```typescript
// next.config.ts
webpack: (config) => {
  config.optimization.splitChunks = {
    cacheGroups: {
      pdfProcessing: {
        test: /[\\/]node_modules[\\/](pdf-lib|pdfjs-dist)[\\/]/,
        name: 'pdf-processing',
      },
      excelProcessing: {
        test: /[\\/]node_modules[\\/](xlsx)[\\/]/,
        name: 'excel-processing',
      },
    },
  };
}
```

---

## 🧹 Memory Cleanup Checklist

After EVERY processing:
```typescript
// 1. Revoke URLs
URL.revokeObjectURL(url);

// 2. Clear canvas
canvas.width = 0;
canvas.height = 0;

// 3. Terminate workers (for large jobs)
worker.terminate();

// 4. Clear file input
fileInput.value = '';

// 5. Null large variables
arrayBuffer = null;
```

---

## 👷 Worker Pool Pattern

```typescript
export class WorkerPool {
  constructor(workerScript: string) {
    const cores = navigator.hardwareConcurrency || 4;
    this.maxWorkers = Math.min(Math.max(cores - 1, 1), 4);
    
    for (let i = 0; i < this.maxWorkers; i++) {
      this.workers.push(new Worker(workerScript));
    }
  }
  
  destroy() {
    this.workers.forEach(w => w.terminate());
    this.workers = [];
  }
}
```

---

## 🛑 Cancel Pattern

```typescript
// In component
const processorRef = useRef<Processor | null>(null);

const handleProcess = async () => {
  const processor = new Processor();
  processorRef.current = processor;
  
  try {
    await processor.process(input);
  } catch (error) {
    if (error.message === 'Processing cancelled') {
      // User cancelled
    }
  }
};

const handleCancel = () => {
  processorRef.current?.cancel();
};

// Cleanup on unmount
useEffect(() => {
  return () => {
    processorRef.current?.cancel();
  };
}, []);
```

---

## 📊 Performance Targets

```
Bundle Size:
  Initial:      < 300KB ✅
  Per tool:     < 1MB   ✅

Memory:
  Idle:         < 100MB ✅
  Processing:   < 2GB   ✅
  After cleanup:< 200MB ✅

Speed:
  Small file:   < 2s    ✅
  Large file:   < 10s   ✅
```

---

## 🚨 Common Mistakes

### ❌ Mistake 1: No dynamic import
```typescript
// This loads ALL processors on page load!
import { PDFMergeProcessor } from '@/processors/pdf';
```

### ❌ Mistake 2: Forgot revokeObjectURL
```typescript
// Memory leak! URL never freed
const url = URL.createObjectURL(blob);
download(url);
// Missing: URL.revokeObjectURL(url)
```

### ❌ Mistake 3: Too many workers
```typescript
// Will freeze low-end laptops!
const workers = 8;
```

### ❌ Mistake 4: No cancel support
```typescript
// User stuck waiting for 200MB PDF
// No way to cancel!
```

---

## ✅ Quick Test Checklist

Before committing ANY tool:
- [ ] Dynamic import used?
- [ ] URL.revokeObjectURL called?
- [ ] Canvas cleaned up?
- [ ] Worker pool sized correctly?
- [ ] Cancel button works?
- [ ] Memory usage acceptable?
- [ ] Bundle size checked?

---

## 🎯 Priority Order

1. **Dynamic imports** - Prevents slow first load
2. **Memory cleanup** - Prevents crashes
3. **Worker sizing** - Prevents freezing
4. **Cancel support** - Better UX

Implement in this order!

---

**Print this and keep next to your keyboard! 📌**
