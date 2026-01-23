# 🚀 KẾ HOẠCH MIGRATION - PHẦN 2: IMAGE & PDF TOOLS

## **NGÀY 3 - Thứ 4 (29/01)** - Image Tools (8 tools)

### ⏰ Sáng (8:00 - 12:00): Basic Image Tools

#### 1. Image Resize (45 phút)
**File:** `src/lib/client-processing/processors/image/resize.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface ResizeOptions {
  file: File;
  width: number;
  height: number;
  maintainAspectRatio: boolean;
  format: 'png' | 'jpeg' | 'webp';
  quality: number; // 0-1
}

export class ImageResizeProcessor extends BaseProcessor<ResizeOptions, Blob> {
  async process(options: ResizeOptions): Promise<Blob> {
    this.updateProgress({ stage: 'reading', progress: 20, message: 'Đang đọc ảnh...' });

    const dataUrl = await readFileAsDataURL(options.file);
    const img = await this.loadImage(dataUrl);

    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang resize...' });

    let { width, height } = options;

    if (options.maintainAspectRatio) {
      const aspectRatio = img.width / img.height;
      if (width && !height) {
        height = Math.round(width / aspectRatio);
      } else if (height && !width) {
        width = Math.round(height * aspectRatio);
      }
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0, width, height);

    this.updateProgress({ stage: 'generating', progress: 80, message: 'Đang tạo file...' });

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create blob'));
        },
        `image/${options.format}`,
        options.quality
      );
    });

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return blob;
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = src;
    });
  }
}
```

#### 2. Image Convert (45 phút)
**File:** `src/lib/client-processing/processors/image/convert.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface ConvertOptions {
  file: File;
  format: 'png' | 'jpeg' | 'webp';
  quality: number; // 0-1
}

export class ImageConvertProcessor extends BaseProcessor<ConvertOptions, Blob> {
  async process(options: ConvertOptions): Promise<Blob> {
    this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc ảnh...' });

    const dataUrl = await readFileAsDataURL(options.file);
    const img = await this.loadImage(dataUrl);

    this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi...' });

    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;

    const ctx = canvas.getContext('2d')!;
    
    // For JPEG, fill white background
    if (options.format === 'jpeg') {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    
    ctx.drawImage(img, 0, 0);

    this.updateProgress({ stage: 'generating', progress: 80, message: 'Đang tạo file...' });

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create blob'));
        },
        `image/${options.format}`,
        options.quality
      );
    });

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return blob;
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = src;
    });
  }
}
```

#### 3. Image Compress (1 giờ)
**File:** `src/lib/client-processing/processors/image/compress.ts`

```typescript
import imageCompression from 'browser-image-compression';
import { BaseProcessor } from '../../core/base-processor';

export interface CompressOptions {
  file: File;
  maxSizeMB: number;
  maxWidthOrHeight?: number;
  quality: number; // 0-1
}

export class ImageCompressProcessor extends BaseProcessor<CompressOptions, Blob> {
  async process(options: CompressOptions): Promise<Blob> {
    this.updateProgress({ stage: 'processing', progress: 30, message: 'Đang nén ảnh...' });

    try {
      const compressedFile = await imageCompression(options.file, {
        maxSizeMB: options.maxSizeMB,
        maxWidthOrHeight: options.maxWidthOrHeight,
        useWebWorker: true,
        initialQuality: options.quality,
        onProgress: (progress) => {
          this.updateProgress({
            stage: 'processing',
            progress: 30 + (progress * 0.6),
            message: `Đang nén... ${progress}%`
          });
        }
      });

      this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
      return compressedFile;
    } catch (error) {
      throw new Error('Failed to compress image');
    }
  }
}
```

#### 4. Image Edit (1.5 giờ)
**File:** `src/lib/client-processing/processors/image/edit.ts`

```typescript
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface EditOptions {
  file: File;
  rotate?: number; // degrees: 0, 90, 180, 270
  flipHorizontal?: boolean;
  flipVertical?: boolean;
  filter?: 'grayscale' | 'sepia' | 'invert' | 'brightness' | 'contrast' | 'none';
  filterValue?: number; // 0-100 for brightness/contrast
  format: 'png' | 'jpeg' | 'webp';
  quality: number;
}

export class ImageEditProcessor extends BaseProcessor<EditOptions, Blob> {
  async process(options: EditOptions): Promise<Blob> {
    this.updateProgress({ stage: 'reading', progress: 20, message: 'Đang đọc ảnh...' });

    const dataUrl = await readFileAsDataURL(options.file);
    const img = await this.loadImage(dataUrl);

    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang chỉnh sửa...' });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;

    // Handle rotation
    const rotate = options.rotate || 0;
    if (rotate === 90 || rotate === 270) {
      canvas.width = img.height;
      canvas.height = img.width;
    } else {
      canvas.width = img.width;
      canvas.height = img.height;
    }

    // Apply transformations
    ctx.save();
    
    // Translate to center
    ctx.translate(canvas.width / 2, canvas.height / 2);
    
    // Rotate
    if (rotate) {
      ctx.rotate((rotate * Math.PI) / 180);
    }
    
    // Flip
    const scaleX = options.flipHorizontal ? -1 : 1;
    const scaleY = options.flipVertical ? -1 : 1;
    ctx.scale(scaleX, scaleY);
    
    // Draw image
    ctx.drawImage(img, -img.width / 2, -img.height / 2);
    ctx.restore();

    // Apply filters
    if (options.filter && options.filter !== 'none') {
      this.applyFilter(ctx, canvas, options.filter, options.filterValue);
    }

    this.updateProgress({ stage: 'generating', progress: 80, message: 'Đang tạo file...' });

    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Failed to create blob'));
        },
        `image/${options.format}`,
        options.quality
      );
    });

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return blob;
  }

  private applyFilter(
    ctx: CanvasRenderingContext2D,
    canvas: HTMLCanvasElement,
    filter: string,
    value: number = 50
  ) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;

    switch (filter) {
      case 'grayscale':
        for (let i = 0; i < data.length; i += 4) {
          const avg = (data[i] + data[i + 1] + data[i + 2]) / 3;
          data[i] = data[i + 1] = data[i + 2] = avg;
        }
        break;

      case 'sepia':
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          data[i] = Math.min(255, r * 0.393 + g * 0.769 + b * 0.189);
          data[i + 1] = Math.min(255, r * 0.349 + g * 0.686 + b * 0.168);
          data[i + 2] = Math.min(255, r * 0.272 + g * 0.534 + b * 0.131);
        }
        break;

      case 'invert':
        for (let i = 0; i < data.length; i += 4) {
          data[i] = 255 - data[i];
          data[i + 1] = 255 - data[i + 1];
          data[i + 2] = 255 - data[i + 2];
        }
        break;

      case 'brightness':
        const brightnessFactor = (value - 50) * 2.55;
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, Math.max(0, data[i] + brightnessFactor));
          data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + brightnessFactor));
          data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + brightnessFactor));
        }
        break;

      case 'contrast':
        const contrastFactor = (259 * (value + 255)) / (255 * (259 - value));
        for (let i = 0; i < data.length; i += 4) {
          data[i] = Math.min(255, Math.max(0, contrastFactor * (data[i] - 128) + 128));
          data[i + 1] = Math.min(255, Math.max(0, contrastFactor * (data[i + 1] - 128) + 128));
          data[i + 2] = Math.min(255, Math.max(0, contrastFactor * (data[i + 2] - 128) + 128));
        }
        break;
    }

    ctx.putImageData(imageData, 0, 0);
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = src;
    });
  }
}
```

### ⏰ Chiều (13:00 - 17:00): Advanced Image Tools

#### 5. Image to PDF (1 giờ)
**File:** `src/lib/client-processing/processors/image/to-pdf.ts`

```typescript
import jsPDF from 'jspdf';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsDataURL } from '../../utils/file-utils';

export interface ImageToPDFOptions {
  files: File[];
  pageSize: 'a4' | 'letter' | 'a3';
  orientation: 'portrait' | 'landscape';
  margin: number; // in mm
}

export class ImageToPDFProcessor extends BaseProcessor<ImageToPDFOptions, Blob> {
  async process(options: ImageToPDFOptions): Promise<Blob> {
    const pdf = new jsPDF({
      orientation: options.orientation,
      unit: 'mm',
      format: options.pageSize
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = options.margin;

    for (let i = 0; i < options.files.length; i++) {
      const file = options.files[i];
      
      this.updateProgress({
        stage: 'processing',
        progress: Math.round(((i + 1) / options.files.length) * 90),
        message: `Đang xử lý ảnh ${i + 1}/${options.files.length}`,
        currentFile: file.name,
        totalFiles: options.files.length,
        processedFiles: i
      });

      const dataUrl = await readFileAsDataURL(file);
      const img = await this.loadImage(dataUrl);

      // Calculate dimensions to fit page
      const imgWidth = img.width;
      const imgHeight = img.height;
      const maxWidth = pageWidth - (2 * margin);
      const maxHeight = pageHeight - (2 * margin);

      let width = imgWidth;
      let height = imgHeight;

      if (width > maxWidth) {
        const ratio = maxWidth / width;
        width = maxWidth;
        height = height * ratio;
      }

      if (height > maxHeight) {
        const ratio = maxHeight / height;
        height = maxHeight;
        width = width * ratio;
      }

      // Center image on page
      const x = (pageWidth - width) / 2;
      const y = (pageHeight - height) / 2;

      if (i > 0) {
        pdf.addPage();
      }

      pdf.addImage(dataUrl, 'JPEG', x, y, width, height);
    }

    this.updateProgress({ stage: 'generating', progress: 95, message: 'Đang tạo PDF...' });

    const pdfBlob = pdf.output('blob');

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return pdfBlob;
  }

  private loadImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = src;
    });
  }
}
```

#### 6. Note: Beautify Screenshot, OCR, Remove Background (1 giờ)
**Những tools này ĐÃ CÓ SẴN client-side implementation rồi!**

Chỉ cần verify và document:

**File:** `src/lib/client-processing/processors/image/index.ts`

```typescript
export * from './resize';
export * from './convert';
export * from './compress';
export * from './edit';
export * from './to-pdf';

// These are already implemented client-side:
// - Beautify Screenshot: src/app/tools/image/beautify-screenshot
// - Image to Text (OCR): src/app/tools/image/image-to-text (using Tesseract.js)
// - Remove Background: src/app/tools/image/remove-background (using @imgly/background-removal)
```

#### 7. Integration & Testing (2 giờ)
- Update all image tool pages
- Test với nhiều formats (JPG, PNG, WEBP, GIF)
- Test với ảnh lớn (>10MB)
- Test batch processing (multiple images)

### 🎯 End of Day 3 Checklist:
- [ ] 5 new Image processors implemented ✅
- [ ] 3 existing Image tools verified ✅
- [ ] All 8 Image tools working client-side ✅
- [ ] Tested with various image formats ✅
- [ ] Performance optimized ✅

---

## **NGÀY 4 - Thứ 5 (30/01)** - PDF Tools Part 1 (3 tools)

### ⏰ Sáng (8:00 - 12:00): PDF Merge & Split

#### 1. PDF Merge (2 giờ)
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
      const file = options.files[i];
      
      this.updateProgress({
        stage: 'processing',
        progress: 10 + Math.round(((i + 1) / options.files.length) * 70),
        message: `Đang gộp file ${i + 1}/${options.files.length}`,
        currentFile: file.name,
        totalFiles: options.files.length,
        processedFiles: i
      });

      try {
        const arrayBuffer = await readFileAsArrayBuffer(file);
        const pdf = await PDFDocument.load(arrayBuffer);
        const copiedPages = await mergedPdf.copyPages(pdf, pdf.getPageIndices());
        
        copiedPages.forEach((page) => {
          mergedPdf.addPage(page);
        });
      } catch (error) {
        throw new Error(`Failed to process ${file.name}: ${error}`);
      }
    }

    this.updateProgress({ stage: 'generating', progress: 90, message: 'Đang tạo PDF...' });

    const pdfBytes = await mergedPdf.save();

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return pdfBytes;
  }
}
```

#### 2. PDF Split (2 giờ)
**File:** `src/lib/client-processing/processors/pdf/split.ts`

```typescript
import { PDFDocument } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface SplitPDFOptions {
  file: File;
  mode: 'pages' | 'ranges';
  pages?: number[]; // [1, 3, 5] - specific pages
  ranges?: Array<{ start: number; end: number }>; // [{ start: 1, end: 3 }, { start: 5, end: 7 }]
}

export interface SplitPDFResult {
  pdfs: Uint8Array[];
  filenames: string[];
}

export class PDFSplitProcessor extends BaseProcessor<SplitPDFOptions, SplitPDFResult> {
  async process(options: SplitPDFOptions): Promise<SplitPDFResult> {
    this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc PDF...' });

    const arrayBuffer = await readFileAsArrayBuffer(options.file);
    const sourcePdf = await PDFDocument.load(arrayBuffer);
    const totalPages = sourcePdf.getPageCount();

    const pdfs: Uint8Array[] = [];
    const filenames: string[] = [];
    const baseName = options.file.name.replace('.pdf', '');

    if (options.mode === 'pages' && options.pages) {
      // Split by specific pages
      for (let i = 0; i < options.pages.length; i++) {
        const pageNum = options.pages[i];
        
        this.updateProgress({
          stage: 'processing',
          progress: 10 + Math.round(((i + 1) / options.pages.length) * 70),
          message: `Đang tách trang ${pageNum}...`
        });

        if (pageNum < 1 || pageNum > totalPages) {
          throw new Error(`Page ${pageNum} out of range (1-${totalPages})`);
        }

        const newPdf = await PDFDocument.create();
        const [copiedPage] = await newPdf.copyPages(sourcePdf, [pageNum - 1]);
        newPdf.addPage(copiedPage);

        const pdfBytes = await newPdf.save();
        pdfs.push(pdfBytes);
        filenames.push(`${baseName}_page_${pageNum}.pdf`);
      }
    } else if (options.mode === 'ranges' && options.ranges) {
      // Split by ranges
      for (let i = 0; i < options.ranges.length; i++) {
        const range = options.ranges[i];
        
        this.updateProgress({
          stage: 'processing',
          progress: 10 + Math.round(((i + 1) / options.ranges.length) * 70),
          message: `Đang tách trang ${range.start}-${range.end}...`
        });

        if (range.start < 1 || range.end > totalPages || range.start > range.end) {
          throw new Error(`Invalid range: ${range.start}-${range.end}`);
        }

        const newPdf = await PDFDocument.create();
        const pageIndices = Array.from(
          { length: range.end - range.start + 1 },
          (_, idx) => range.start - 1 + idx
        );
        
        const copiedPages = await newPdf.copyPages(sourcePdf, pageIndices);
        copiedPages.forEach(page => newPdf.addPage(page));

        const pdfBytes = await newPdf.save();
        pdfs.push(pdfBytes);
        filenames.push(`${baseName}_pages_${range.start}-${range.end}.pdf`);
      }
    }

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return { pdfs, filenames };
  }
}
```

### ⏰ Chiều (13:00 - 17:00): PDF Edit & Compress

#### 3. PDF Edit (Rotate & Reorder) (2 giờ)
**File:** `src/lib/client-processing/processors/pdf/edit.ts`

```typescript
import { PDFDocument, degrees } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface PDFEditOptions {
  file: File;
  operations: Array<{
    type: 'rotate' | 'delete' | 'reorder';
    pageIndex?: number;
    rotation?: 90 | 180 | 270; // degrees
    newOrder?: number[]; // for reorder: [2, 0, 1] means page 3, 1, 2
  }>;
}

export class PDFEditProcessor extends BaseProcessor<PDFEditOptions, Uint8Array> {
  async process(options: PDFEditOptions): Promise<Uint8Array> {
    this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc PDF...' });

    const arrayBuffer = await readFileAsArrayBuffer(options.file);
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    const totalPages = pdfDoc.getPageCount();

    for (let i = 0; i < options.operations.length; i++) {
      const op = options.operations[i];
      
      this.updateProgress({
        stage: 'processing',
        progress: 10 + Math.round(((i + 1) / options.operations.length) * 70),
        message: `Đang thực hiện thao tác ${i + 1}/${options.operations.length}...`
      });

      switch (op.type) {
        case 'rotate':
          if (op.pageIndex !== undefined && op.rotation) {
            const page = pdfDoc.getPage(op.pageIndex);
            page.setRotation(degrees(op.rotation));
          }
          break;

        case 'delete':
          if (op.pageIndex !== undefined) {
            pdfDoc.removePage(op.pageIndex);
          }
          break;

        case 'reorder':
          if (op.newOrder) {
            const newPdf = await PDFDocument.create();
            const copiedPages = await newPdf.copyPages(pdfDoc, op.newOrder);
            copiedPages.forEach(page => newPdf.addPage(page));
            
            // Replace current doc with reordered one
            const reorderedBytes = await newPdf.save();
            const reorderedDoc = await PDFDocument.load(reorderedBytes);
            
            // Clear and copy pages
            while (pdfDoc.getPageCount() > 0) {
              pdfDoc.removePage(0);
            }
            
            const pages = await pdfDoc.copyPages(reorderedDoc, reorderedDoc.getPageIndices());
            pages.forEach(page => pdfDoc.addPage(page));
          }
          break;
      }
    }

    this.updateProgress({ stage: 'generating', progress: 90, message: 'Đang lưu PDF...' });

    const pdfBytes = await pdfDoc.save();

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return pdfBytes;
  }
}
```

#### 4. PDF Compress (Basic) (2 giờ)
**File:** `src/lib/client-processing/processors/pdf/compress.ts`

```typescript
import { PDFDocument } from 'pdf-lib';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface CompressPDFOptions {
  file: File;
  level: 'low' | 'medium' | 'high'; // compression level
}

export class PDFCompressProcessor extends BaseProcessor<CompressPDFOptions, Uint8Array> {
  async process(options: CompressPDFOptions): Promise<Uint8Array> {
    this.updateProgress({ stage: 'reading', progress: 20, message: 'Đang đọc PDF...' });

    const arrayBuffer = await readFileAsArrayBuffer(options.file);
    const pdfDoc = await PDFDocument.load(arrayBuffer);

    this.updateProgress({ stage: 'processing', progress: 50, message: 'Đang nén PDF...' });

    // Basic compression: remove metadata, optimize structure
    // Note: This is basic compression. For better results, would need image compression
    
    const compressOptions = {
      useObjectStreams: true,
      addDefaultPage: false,
      objectsPerTick: 50
    };

    this.updateProgress({ stage: 'generating', progress: 80, message: 'Đang lưu PDF...' });

    const pdfBytes = await pdfDoc.save(compressOptions);

    // Calculate compression ratio
    const originalSize = arrayBuffer.byteLength;
    const compressedSize = pdfBytes.byteLength;
    const ratio = ((1 - compressedSize / originalSize) * 100).toFixed(1);

    this.updateProgress({ 
      stage: 'done', 
      progress: 100, 
      message: `Hoàn thành! Giảm ${ratio}%` 
    });

    return pdfBytes;
  }
}
```

### 🎯 End of Day 4 Checklist:
- [ ] PDF Merge implemented ✅
- [ ] PDF Split implemented ✅
- [ ] PDF Edit implemented ✅
- [ ] PDF Compress (basic) implemented ✅
- [ ] All tested with various PDFs ✅

---

## **NGÀY 5 - Thứ 6 (31/01)** - PDF Tools Part 2 & Excel Tools Start

### ⏰ Sáng (8:00 - 12:00): PDF to Image

#### 1. PDF to Image (3 giờ)
**File:** `src/lib/client-processing/processors/pdf/to-image.ts`

```typescript
import * as pdfjsLib from 'pdfjs-dist';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

// Configure PDF.js worker
pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.min.js`;

export interface PDFToImageOptions {
  file: File;
  format: 'png' | 'jpeg';
  quality: number; // 0-1
  scale: number; // 1 = 72dpi, 2 = 144dpi, etc.
  pages: 'all' | number[]; // 'all' or specific page numbers
}

export interface PDFToImageResult {
  images: Blob[];
  filenames: string[];
}

export class PDFToImageProcessor extends BaseProcessor<PDFToImageOptions, PDFToImageResult> {
  async process(options: PDFToImageOptions): Promise<PDFToImageResult> {
    this.updateProgress({ stage: 'reading', progress: 10, message: 'Đang đọc PDF...' });

    const arrayBuffer = await readFileAsArrayBuffer(options.file);
    const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;

    const totalPages = pdf.numPages;
    const pagesToProcess = options.pages === 'all' 
      ? Array.from({ length: totalPages }, (_, i) => i + 1)
      : options.pages;

    const images: Blob[] = [];
    const filenames: string[] = [];
    const baseName = options.file.name.replace('.pdf', '');

    for (let i = 0; i < pagesToProcess.length; i++) {
      const pageNum = pagesToProcess[i];
      
      this.updateProgress({
        stage: 'processing',
        progress: 10 + Math.round(((i + 1) / pagesToProcess.length) * 80),
        message: `Đang chuyển đổi trang ${pageNum}/${totalPages}...`,
        currentFile: `Page ${pageNum}`,
        totalFiles: pagesToProcess.length,
        processedFiles: i
      });

      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: options.scale });

      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d')!;
      canvas.width = viewport.width;
      canvas.height = viewport.height;

      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Failed to create blob'));
          },
          `image/${options.format}`,
          options.quality
        );
      });

      images.push(blob);
      filenames.push(`${baseName}_page_${pageNum}.${options.format}`);
    }

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return { images, filenames };
  }
}
```

### ⏰ Chiều (13:00 - 17:00): Excel Tools (Start)

#### 2. Excel to CSV (1 giờ)
**File:** `src/lib/client-processing/processors/excel/to-csv.ts`

```typescript
import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ExcelToCSVOptions {
  file: File;
  sheetName?: string; // If not provided, use first sheet
}

export class ExcelToCSVProcessor extends BaseProcessor<ExcelToCSVOptions, string> {
  async process(options: ExcelToCSVOptions): Promise<string> {
    this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc Excel...' });

    const arrayBuffer = await readFileAsArrayBuffer(options.file);
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi...' });

    const sheetName = options.sheetName || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      throw new Error(`Sheet "${sheetName}" not found`);
    }

    const csv = XLSX.utils.sheet_to_csv(worksheet);

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return csv;
  }
}
```

#### 3. Excel to JSON (1 giờ)
**File:** `src/lib/client-processing/processors/excel/to-json.ts`

```typescript
import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ExcelToJSONOptions {
  file: File;
  sheetName?: string;
}

export class ExcelToJSONProcessor extends BaseProcessor<ExcelToJSONOptions, object[]> {
  async process(options: ExcelToJSONOptions): Promise<object[]> {
    this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc Excel...' });

    const arrayBuffer = await readFileAsArrayBuffer(options.file);
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi...' });

    const sheetName = options.sheetName || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      throw new Error(`Sheet "${sheetName}" not found`);
    }

    const json = XLSX.utils.sheet_to_json(worksheet);

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return json;
  }
}
```

#### 4. Excel to HTML (1 giờ)
**File:** `src/lib/client-processing/processors/excel/to-html.ts`

```typescript
import * as XLSX from 'xlsx';
import { BaseProcessor } from '../../core/base-processor';
import { readFileAsArrayBuffer } from '../../utils/file-utils';

export interface ExcelToHTMLOptions {
  file: File;
  sheetName?: string;
}

export class ExcelToHTMLProcessor extends BaseProcessor<ExcelToHTMLOptions, string> {
  async process(options: ExcelToHTMLOptions): Promise<string> {
    this.updateProgress({ stage: 'reading', progress: 30, message: 'Đang đọc Excel...' });

    const arrayBuffer = await readFileAsArrayBuffer(options.file);
    const workbook = XLSX.read(arrayBuffer, { type: 'array' });

    this.updateProgress({ stage: 'processing', progress: 60, message: 'Đang chuyển đổi...' });

    const sheetName = options.sheetName || workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];

    if (!worksheet) {
      throw new Error(`Sheet "${sheetName}" not found`);
    }

    const html = XLSX.utils.sheet_to_html(worksheet);

    this.updateProgress({ stage: 'done', progress: 100, message: 'Hoàn thành!' });
    return html;
  }
}
```

### 🎯 End of Week 1 Checklist:
- [ ] PDF to Image implemented ✅
- [ ] 3 Excel tools started ✅
- [ ] Total: 12 Text + 4 Generator + 8 Image + 5 PDF + 3 Excel = **32 tools** ✅
- [ ] All code tested ✅
- [ ] Ready for Week 2 ✅

---

**[File này chứa TUẦN 1 hoàn chỉnh. TUẦN 2-4 sẽ ở file riêng để dễ quản lý]**

## 📊 PROGRESS TRACKER - END OF WEEK 1

### ✅ Completed (27 tools)
- Text Tools: 8/8 ✅
- Generator Tools: 4/4 ✅
- Image Tools: 8/8 ✅
- PDF Tools: 5/6 ✅ (missing: PDF to Word - will keep server-side)
- Excel Tools: 3/6 ⏳ (in progress)

### 🎯 Next Week Goals
- Complete Excel Tools (3 remaining)
- Word Tools (3/4)
- Integration & Testing
- Performance Optimization
- Documentation

### 💰 Cost Savings So Far
- Migrated: 27/32 tools = 84%
- Estimated savings: ~$180/month
