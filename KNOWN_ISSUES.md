# Known Issues / Todo List

## PDF to Image Tool

**Status:** ⚠️ Partially Working (Placeholder only)

**Issue:** 
- File download về chỉ có ảnh trang chữ "Page X of Y" thay vì nội dung thực của PDF
- Backend đang tạo placeholder SVG vì không có Poppler/Ghostscript binaries

**Root Cause:**
- `src/lib/pdf-to-image-actions.ts` sử dụng `node-poppler` package
- Poppler binaries không có trên server
- Fallback về placeholder SVG với thông tin trang

**Solution Options:**

### Option 1: Install Poppler Binaries (Recommended)
```bash
# Windows
choco install poppler

# Linux
sudo apt-get install poppler-utils

# macOS
brew install poppler
```

### Option 2: Use Alternative Library
- Thay `node-poppler` bằng `pdf2pic` hoặc `pdfjs-dist`
- Render PDF trực tiếp bằng Canvas API

### Option 3: Use External Service
- Upload PDF lên third-party service (CloudConvert, PDF.co)
- Chi phí: $$ nhưng không cần maintain infrastructure

**Files Affected:**
- `src/lib/pdf-to-image-actions.ts` - Main conversion logic
- `src/app/tools/pdf/to-image/page.tsx` - UI with warning alert

**Priority:** Low (Tool vẫn hoạt động với placeholder)

**Estimated Effort:** 2-4 hours depending on solution

---

**Created:** December 11, 2025
**Last Updated:** December 11, 2025
