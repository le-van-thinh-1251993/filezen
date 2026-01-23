# 📋 KẾ HOẠCH CHUYỂN ĐỔI: SERVER-SIDE → CLIENT-SIDE PROCESSING

**Mục tiêu:** Giảm chi phí server bằng cách chuyển xử lý file từ backend sang client-side (browser)

**Ngày tạo:** 2026-01-23  
**Ước tính thời gian:** 3-4 tuần  
**Mức độ ưu tiên:** HIGH

---

## 🎯 TẦM NHÌN TỔNG QUAN

### Hiện tại (Server-side)
```
User → Upload to S3 → API creates Job → Redis Queue → Worker processes → Download result
                                                      ↓
                                              PostgreSQL (tracking)
```

**Chi phí:**
- ✗ S3 storage costs (upload + processed files)
- ✗ Redis costs (queue management)
- ✗ Server compute costs (workers processing)
- ✗ Database costs (job tracking)
- ✗ Bandwidth costs (upload + download)

### Mục tiêu (Client-side)
```
User → Browser processes locally → Download result
```

**Lợi ích:**
- ✓ KHÔNG cần S3 storage
- ✓ KHÔNG cần Redis queue
- ✓ KHÔNG cần workers
- ✓ Giảm 90% database writes
- ✓ Giảm 95% bandwidth costs
- ✓ Tăng privacy (files không rời khỏi browser)
- ✓ Xử lý nhanh hơn (không cần upload/download)

---

## 📊 PHÂN TÍCH CÔNG CỤ

### ✅ Có thể chuyển sang Client-side (Ưu tiên cao)

#### 1. **Image Tools** (100% client-side ready)
- **Resize** → Canvas API
- **Convert** → Canvas API (JPG/PNG/WEBP)
- **Compress** → Canvas API với quality settings
- **Edit** → Canvas API (rotate, flip, filters)
- **Beautify Screenshot** → Canvas API + CSS effects
- **OCR (Image to Text)** → Tesseract.js (đã có sẵn)
- **Remove Background** → @imgly/background-removal (đã có sẵn)

**Libraries cần:**
- `browser-image-compression` (compress)
- `tesseract.js` (OCR - đã có)
- `@imgly/background-removal` (đã có)

---

#### 2. **PDF Tools** (80% client-side ready)
- **Merge PDF** → pdf-lib
- **Split PDF** → pdf-lib
- **Compress PDF** → pdf-lib (reduce image quality)
- **Edit PDF** → pdf-lib (rotate, reorder pages)
- **PDF to Image** → pdf.js + Canvas
- **PDF to Word** → ⚠️ Phức tạp (cần server hoặc paid API)
- **PDF to Excel/CSV** → pdf.js + parsing logic
- **PDF to HTML** → pdf.js + text extraction
- **PDF to Text** → pdf.js

**Libraries cần:**
- `pdf-lib` (manipulation)
- `pdfjs-dist` (rendering, text extraction)
- `jspdf` (generation)

---

#### 3. **Excel Tools** (90% client-side ready)
- **Excel to CSV** → xlsx
- **Excel to JSON** → xlsx
- **Excel to HTML** → xlsx + custom renderer
- **Excel to PDF** → xlsx + jspdf
- **Merge Excel** → xlsx
- **Split Excel** → xlsx

**Libraries cần:**
- `xlsx` (SheetJS)
- `jspdf` + `jspdf-autotable` (PDF generation)

---

#### 4. **Word Tools** (60% client-side ready)
- **Word to Text** → mammoth.js
- **Word to HTML** → mammoth.js
- **Word to PDF** → ⚠️ Phức tạp (cần docx-preview + jspdf)
- **Merge Word** → ⚠️ Phức tạp
- **Duplicate Finder** → mammoth.js + text comparison

**Libraries cần:**
- `mammoth.js` (DOCX to HTML/Text)
- `docx-preview` (rendering)
- `pizzip` + `docxtemplater` (manipulation)

---

#### 5. **Text Tools** (100% client-side ready)
- **Word Counter** → Pure JS
- **Case Converter** → Pure JS
- **URL Encoder/Decoder** → Pure JS
- **CSV to JSON** → papaparse
- **Base64** → Pure JS (btoa/atob)
- **JSON Beautify** → Pure JS
- **Text Compare** → diff library
- **Bulk Renamer** → Pure JS

**Libraries cần:**
- `papaparse` (CSV parsing)
- `diff` (text comparison)

---

#### 6. **Generator Tools** (100% client-side ready)
- **QR Code** → qrcode.js (đã có)
- **Password** → Pure JS
- **Lorem Ipsum** → Pure JS
- **Cover Letter** → Pure JS + templates

**Libraries cần:**
- `qrcode` (đã có)

---

### ⚠️ Cần giữ Server-side (hoặc dùng paid API)

1. **PDF to Word** - Conversion phức tạp, cần OCR + layout detection
2. **Word to PDF** - Layout preservation khó
3. **Image to PDF (complex)** - Nếu cần OCR layer
4. **Remove Background (fallback)** - Nếu client yếu, dùng API

**Giải pháp:**
- Dùng **paid APIs** như CloudConvert, Zamzar (pay-per-use)
- Hoặc giữ minimal server cho những tools này
- Hoặc bỏ features này (ít dùng)

---

## 🗓️ KẾ HOẠCH TRIỂN KHAI (4 tuần)

### **TUẦN 1: Setup Infrastructure**

#### Day 1-2: Setup Client-side Processing Framework
```typescript
// src/lib/client-processing/
├── core/
│   ├── processor.ts          // Base processor class
│   ├── worker-pool.ts         // Web Workers pool
│   └── progress-tracker.ts    // Progress tracking
├── processors/
│   ├── image/
│   ├── pdf/
│   ├── excel/
│   ├── word/
│   └── text/
└── utils/
    ├── file-reader.ts
    ├── download.ts
    └── validation.ts
```

**Tasks:**
- [ ] Tạo base `ClientProcessor` class
- [ ] Setup Web Workers pool để không block UI
- [ ] Implement progress tracking system
- [ ] Tạo file validation utilities

#### Day 3-4: Install Dependencies
```bash
npm install --save \
  pdf-lib \
  pdfjs-dist \
  jspdf jspdf-autotable \
  xlsx \
  mammoth \
  browser-image-compression \
  papaparse \
  diff
```

**Tasks:**
- [ ] Install all client-side libraries
- [ ] Configure webpack/next.config để handle workers
- [ ] Test library compatibility

#### Day 5-7: Create Shared Components
```typescript
// src/components/client-processing/
├── FileDropzone.tsx           // Unified dropzone
├── ProcessingProgress.tsx     // Progress bar
├── ResultPreview.tsx          // Preview results
└── DownloadButton.tsx         // Download processed files
```

**Tasks:**
- [ ] Tạo reusable UI components
- [ ] Implement drag-and-drop
- [ ] Add file size warnings
- [ ] Create error handling UI

---

### **TUẦN 2: Migrate Image & Text Tools**

#### Day 8-10: Image Tools Migration
**Priority: HIGH** (dễ nhất, impact cao nhất)

```typescript
// src/lib/client-processing/processors/image/

// 1. Resize
export async function resizeImage(file: File, width: number, height: number): Promise<Blob> {
  const img = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0, width, height);
  return canvas.toBlob({ type: 'image/png' });
}

// 2. Compress
import imageCompression from 'browser-image-compression';
export async function compressImage(file: File, quality: number): Promise<Blob> {
  return await imageCompression(file, {
    maxSizeMB: 1,
    quality: quality / 100,
    useWebWorker: true
  });
}

// 3. Convert
export async function convertImage(file: File, format: 'jpeg' | 'png' | 'webp'): Promise<Blob> {
  const img = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = img.width;
  canvas.height = img.height;
  const ctx = canvas.getContext('2d')!;
  ctx.drawImage(img, 0, 0);
  return canvas.toBlob({ type: `image/${format}` });
}
```

**Tasks:**
- [ ] Migrate Resize tool
- [ ] Migrate Compress tool
- [ ] Migrate Convert tool
- [ ] Migrate Edit tool (rotate, flip)
- [ ] Migrate Beautify Screenshot
- [ ] Test với files lớn (>10MB)

#### Day 11-12: Text Tools Migration
**Priority: HIGH** (rất dễ, pure JS)

```typescript
// src/lib/client-processing/processors/text/

// 1. CSV to JSON
import Papa from 'papaparse';
export function csvToJson(csvText: string): object[] {
  const result = Papa.parse(csvText, { header: true });
  return result.data;
}

// 2. Base64
export function encodeBase64(text: string): string {
  return btoa(unescape(encodeURIComponent(text)));
}

// 3. Word Counter
export function countWords(text: string): {
  words: number;
  characters: number;
  sentences: number;
} {
  return {
    words: text.split(/\s+/).filter(Boolean).length,
    characters: text.length,
    sentences: text.split(/[.!?]+/).filter(Boolean).length
  };
}
```

**Tasks:**
- [ ] Migrate tất cả Text tools (dễ, pure JS)
- [ ] Test edge cases
- [ ] Add input validation

#### Day 13-14: Testing & Optimization
**Tasks:**
- [ ] Test performance với files lớn
- [ ] Optimize memory usage
- [ ] Add error handling
- [ ] Create unit tests

---

### **TUẦN 3: Migrate PDF & Excel Tools**

#### Day 15-18: PDF Tools Migration
**Priority: MEDIUM** (phức tạp hơn)

```typescript
// src/lib/client-processing/processors/pdf/

import { PDFDocument } from 'pdf-lib';
import * as pdfjsLib from 'pdfjs-dist';

// 1. Merge PDF
export async function mergePdfs(files: File[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create();
  
  for (const file of files) {
    const arrayBuffer = await file.arrayBuffer();
    const pdf = await PDFDocument.load(arrayBuffer);
    const pages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
    pages.forEach(page => mergedPdf.addPage(page));
  }
  
  return await mergedPdf.save();
}

// 2. Split PDF
export async function splitPdf(file: File, ranges: number[][]): Promise<Uint8Array[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  const results: Uint8Array[] = [];
  
  for (const [start, end] of ranges) {
    const newPdf = await PDFDocument.create();
    const pages = await newPdf.copyPages(pdf, Array.from(
      { length: end - start + 1 }, 
      (_, i) => start + i - 1
    ));
    pages.forEach(page => newPdf.addPage(page));
    results.push(await newPdf.save());
  }
  
  return results;
}

// 3. Compress PDF
export async function compressPdf(file: File): Promise<Uint8Array> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await PDFDocument.load(arrayBuffer);
  
  // Reduce image quality
  const pages = pdf.getPages();
  for (const page of pages) {
    // Implement image compression logic
  }
  
  return await pdf.save({ useObjectStreams: false });
}

// 4. PDF to Image
export async function pdfToImages(file: File): Promise<Blob[]> {
  const arrayBuffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const images: Blob[] = [];
  
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    
    await page.render({
      canvasContext: canvas.getContext('2d')!,
      viewport
    }).promise;
    
    const blob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((b) => resolve(b!), 'image/png');
    });
    images.push(blob);
  }
  
  return images;
}
```

**Tasks:**
- [ ] Migrate Merge PDF
- [ ] Migrate Split PDF
- [ ] Migrate Compress PDF (basic)
- [ ] Migrate Edit PDF (rotate, reorder)
- [ ] Migrate PDF to Image
- [ ] Migrate PDF to Text
- [ ] Test với PDFs lớn (>50MB)

#### Day 19-21: Excel Tools Migration
**Priority: MEDIUM**

```typescript
// src/lib/client-processing/processors/excel/

import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// 1. Excel to JSON
export function excelToJson(file: File): Promise<object[]> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target!.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const json = XLSX.utils.sheet_to_json(firstSheet);
      resolve(json);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

// 2. Excel to CSV
export function excelToCsv(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const data = new Uint8Array(e.target!.result as ArrayBuffer);
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const csv = XLSX.utils.sheet_to_csv(firstSheet);
      resolve(csv);
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

// 3. Excel to PDF
export async function excelToPdf(file: File): Promise<Blob> {
  const json = await excelToJson(file);
  const doc = new jsPDF();
  
  (doc as any).autoTable({
    head: [Object.keys(json[0])],
    body: json.map(row => Object.values(row))
  });
  
  return doc.output('blob');
}
```

**Tasks:**
- [ ] Migrate Excel to CSV
- [ ] Migrate Excel to JSON
- [ ] Migrate Excel to HTML
- [ ] Migrate Excel to PDF
- [ ] Migrate Merge Excel
- [ ] Migrate Split Excel
- [ ] Test với large spreadsheets

---

### **TUẦN 4: Word Tools, Testing & Deployment**

#### Day 22-24: Word Tools Migration
**Priority: LOW** (ít dùng, có thể skip)

```typescript
// src/lib/client-processing/processors/word/

import mammoth from 'mammoth';

// 1. Word to HTML
export async function wordToHtml(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  return result.value;
}

// 2. Word to Text
export async function wordToText(file: File): Promise<string> {
  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer });
  return result.value;
}
```

**Tasks:**
- [ ] Migrate Word to HTML
- [ ] Migrate Word to Text
- [ ] Migrate Duplicate Finder
- [ ] Skip Word to PDF (quá phức tạp) hoặc dùng API

#### Day 25-26: Integration & UI Updates
**Tasks:**
- [ ] Update tất cả tool pages để dùng client-side processors
- [ ] Remove API calls cho migrated tools
- [ ] Update UI với progress indicators
- [ ] Add "Processing locally" badges
- [ ] Update error messages

#### Day 27-28: Testing & Performance Optimization
**Tasks:**
- [ ] Load testing với files lớn
- [ ] Memory leak testing
- [ ] Browser compatibility testing (Chrome, Firefox, Safari, Edge)
- [ ] Mobile browser testing
- [ ] Optimize bundle size (code splitting)
- [ ] Add service worker caching cho libraries

---

## 🔧 IMPLEMENTATION DETAILS

### 1. File Size Limits (Client-side)
```typescript
const CLIENT_SIDE_LIMITS = {
  image: 50 * 1024 * 1024,      // 50MB
  pdf: 100 * 1024 * 1024,       // 100MB
  excel: 50 * 1024 * 1024,      // 50MB
  word: 20 * 1024 * 1024,       // 20MB
  text: 10 * 1024 * 1024        // 10MB
};

// Fallback to server for larger files
if (file.size > CLIENT_SIDE_LIMITS[type]) {
  return processOnServer(file);
}
```

### 2. Web Workers Setup
```typescript
// src/workers/file-processor.worker.ts
import { expose } from 'comlink';

const api = {
  async processImage(data: ArrayBuffer, options: any) {
    // Heavy processing in worker
    return result;
  }
};

expose(api);
```

### 3. Progress Tracking
```typescript
interface ProcessingProgress {
  stage: 'reading' | 'processing' | 'generating' | 'done';
  progress: number; // 0-100
  message: string;
}

const progressCallback = (progress: ProcessingProgress) => {
  updateUI(progress);
};
```

### 4. Error Handling
```typescript
try {
  const result = await processClientSide(file);
  download(result);
} catch (error) {
  if (error instanceof OutOfMemoryError) {
    // Fallback to server
    return processOnServer(file);
  }
  showError(error.message);
}
```

---

## 📦 DEPENDENCIES TO ADD

```json
{
  "dependencies": {
    "pdf-lib": "^1.17.1",
    "pdfjs-dist": "^4.0.379",
    "jspdf": "^2.5.1",
    "jspdf-autotable": "^3.8.2",
    "xlsx": "^0.18.5",
    "mammoth": "^1.7.2",
    "browser-image-compression": "^2.0.2",
    "papaparse": "^5.4.1",
    "diff": "^5.2.0",
    "comlink": "^4.4.1"
  }
}
```

**Bundle size impact:** ~2-3MB (với code splitting)

---

## 🗑️ COMPONENTS TO REMOVE (After migration)

### Backend APIs (can be deleted)
```
src/app/api/
├── image/          ❌ DELETE (except remove-background fallback)
├── pdf/            ❌ DELETE (except pdf-to-word)
├── excel/          ❌ DELETE
├── text/           ❌ DELETE
├── generator/      ❌ DELETE
└── word/           ❌ DELETE (except word-to-pdf)
```

### Infrastructure (can be removed)
```
- Redis queue        ❌ REMOVE
- Worker processes   ❌ REMOVE
- S3 storage         ⚠️  KEEP for user uploads/auth
- Job tracking DB    ⚠️  SIMPLIFY (only for server-side tools)
```

### Environment Variables (can be removed)
```bash
REDIS_URL=...              ❌ REMOVE
S3_ENDPOINT=...            ⚠️  KEEP (for avatars, etc)
WORKER_CONCURRENCY=...     ❌ REMOVE
```

---

## 💰 CHI PHÍ ƯỚC TÍNH

### Hiện tại (Server-side)
```
Redis:           $20/month
S3 Storage:      $50/month (files + processed)
Compute:         $100/month (workers)
Database:        $30/month
Bandwidth:       $40/month
─────────────────────────────
TOTAL:           $240/month
```

### Sau khi migrate (Client-side)
```
Redis:           $0/month      ✓ REMOVED
S3 Storage:      $5/month      ✓ Only avatars
Compute:         $10/month     ✓ Only auth/admin
Database:        $10/month     ✓ Minimal writes
Bandwidth:       $5/month      ✓ Only static assets
─────────────────────────────
TOTAL:           $30/month
```

**TIẾT KIỆM: $210/month = $2,520/year** 🎉

---

## ⚠️ RỦI RO & GIẢI PHÁP

### Rủi ro 1: Browser Compatibility
**Vấn đề:** Một số browsers cũ không support Web Workers, FileReader API  
**Giải pháp:**
- Detect browser capabilities
- Fallback to server cho unsupported browsers
- Show warning message

### Rủi ro 2: Memory Issues
**Vấn đề:** Large files có thể crash browser  
**Giải pháp:**
- Set file size limits
- Use Web Workers để tránh block main thread
- Implement chunked processing
- Fallback to server cho files quá lớn

### Rủi ro 3: Processing Speed
**Vấn đề:** Client-side có thể chậm hơn server (CPU yếu)  
**Giải pháp:**
- Optimize algorithms
- Use Web Workers
- Show progress bar để user biết đang xử lý
- Cho phép cancel operation

### Rủi ro 4: SEO Impact
**Vấn đề:** Client-side processing không tốt cho SEO  
**Giải pháp:**
- Keep server-side rendering cho landing pages
- Add proper meta tags
- Use static site generation cho tool pages

---

## 📈 SUCCESS METRICS

### Technical Metrics
- [ ] 90% tools migrated to client-side
- [ ] <3s processing time cho files <10MB
- [ ] <5% error rate
- [ ] <100ms UI response time
- [ ] <3MB bundle size increase

### Business Metrics
- [ ] 80% reduction in server costs
- [ ] 50% faster processing (no upload/download)
- [ ] 0 file storage costs
- [ ] Improved privacy (files stay local)

### User Metrics
- [ ] Same or better UX
- [ ] Clear progress indicators
- [ ] Helpful error messages
- [ ] Works offline (with service worker)

---

## 🚀 ROLLOUT STRATEGY

### Phase 1: Beta Testing (Week 1-2)
- Deploy to staging
- Test with internal team
- Collect feedback
- Fix critical bugs

### Phase 2: Gradual Rollout (Week 3)
- 10% users → client-side
- 25% users → client-side
- 50% users → client-side
- Monitor error rates

### Phase 3: Full Migration (Week 4)
- 100% users → client-side
- Remove old server-side code
- Shutdown unused infrastructure
- Update documentation

### Phase 4: Cleanup (Week 5)
- Remove Redis
- Reduce S3 usage
- Simplify database schema
- Update deployment scripts

---

## 📝 CHECKLIST

### Pre-migration
- [ ] Backup current database
- [ ] Document all API endpoints
- [ ] Create rollback plan
- [ ] Setup monitoring/alerts

### During migration
- [ ] Test each tool thoroughly
- [ ] Monitor error rates
- [ ] Collect user feedback
- [ ] Fix bugs immediately

### Post-migration
- [ ] Remove old code
- [ ] Update documentation
- [ ] Train support team
- [ ] Celebrate! 🎉

---

## 🔗 RESOURCES

### Documentation
- [pdf-lib docs](https://pdf-lib.js.org/)
- [pdf.js docs](https://mozilla.github.io/pdf.js/)
- [SheetJS docs](https://docs.sheetjs.com/)
- [Mammoth.js docs](https://github.com/mwilliamson/mammoth.js)

### Examples
- [Client-side PDF processing](https://github.com/Hopding/pdf-lib-examples)
- [Browser image compression](https://github.com/Donaldcwl/browser-image-compression)
- [Web Workers best practices](https://web.dev/workers-overview/)

---

## 👥 TEAM ASSIGNMENTS

### Frontend Developer
- Implement client-side processors
- Update UI components
- Handle file validation
- Progress tracking

### Backend Developer
- Maintain fallback APIs
- Cleanup old code
- Database optimization
- Infrastructure removal

### QA Engineer
- Test all tools
- Browser compatibility
- Performance testing
- Load testing

### DevOps
- Update deployment
- Remove infrastructure
- Monitor costs
- Setup alerts

---

## 📞 SUPPORT PLAN

### User Communication
- [ ] Announcement blog post
- [ ] Email to users
- [ ] In-app notification
- [ ] FAQ update

### Support Documentation
- [ ] Update help docs
- [ ] Create troubleshooting guide
- [ ] Browser requirements page
- [ ] Video tutorials

---

**Last Updated:** 2026-01-23  
**Status:** READY TO START  
**Next Action:** Review plan → Get approval → Start Week 1
