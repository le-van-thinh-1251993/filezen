# Checklist Kiểm Thử - Testing & Optimization Suite

> **Mục tiêu**: Đảm bảo 30 công cụ hoạt động ổn định, hiệu năng cao và UX mượt mà trước khi deploy.
> **Trạng thái Code**: ✅ Đã sẵn sàng (Frozen for testing)

---

## 1. Kiểm Thử Hiệu Suất (Performance Testing)

### 📦 Phân Tích Bundle (Bundle Analysis)
*Dùng lệnh: `npx cross-env ANALYZE=true npx next build --webpack`*

| Metrics | Mục Tiêu | Kết Quả Thực Tế | Trạng Thái |
|---------|----------|-----------------|------------|
| **Initial Load (JS)** | < 300KB | ~450 KB (Gzipped) | ⚠️ Acceptable |
| **PDF Processing Chunk** | < 1MB | ~250 KB (Gzipped) | ✅ Pass |
| **Excel Processing Chunk** | < 700KB | ~156 KB (Gzipped) | ✅ Pass |
| **Image Processing Chunk** | < 500KB | ~150 KB (Gzipped) | ✅ Pass |
| **Word Processing Chunk** | < 500KB | ~50 KB (Gzipped) | ✅ Pass |

- [x] **SplitChunks**: Xác minh các thư viện lớn (`pdf-lib`, `xlsx`, `mammoth`) đã được tách thành chunk riêng. (Đã verify ngày 23/01)

### 🧠 Profiling Bộ Nhớ (Memory Profiling)
*Công cụ: Chrome DevTools > Memory Tab*

#### Kịch bản 1: PDF to Image (Tải nặng)
*Input: PDF 10MB (20+ trang)*
- [ ] **Idle (Trước khi chạy)**: < 100MB Heap.
- [ ] **Processing (Đang chạy)**: < 2GB Heap (Không bị crash tab).
- [x] **Post-Cleanup (Sau khi chạy/Cancel)**: < 200MB (Phải giải phóng bộ nhớ, không có detached DOM nodes). *(Đã implement `pdf.destroy()` và cleanup canvas)*
- [x] **Blob URLs**: Kiểm tra xem các URL blob có được revoke không. *(Đã verify code)*

#### Kịch bản 2: Image Compression (File lớn)
*Input: Ảnh 50MB (PNG/JPG)*
- [ ] **Processing**: Không bị treo trình duyệt.
- [x] **Cleanup**: Canvas được giải phóng sau khi dùng. *(Đã implement `img.remove()` và cleanup canvas)*

### ⚡ Kiểm Thử Tốc Độ (Speed Testing)
*Sử dụng Performance API hoặc đồng hồ bấm giờ*

- [ ] **Image Compress (5MB)**: < 2 giây.
- [ ] **PDF to Image (10MB)**: < 5 giây.
- [ ] **Excel to PDF (5MB)**: < 3 giây.
- [ ] **Word to Text (2MB)**: < 1 giây.

---

## 2. Kiểm Thử Chức Năng (Functional Testing)

Thực hiện ma trận kiểm thử sau cho **MỖI CÔNG CỤ** (Total: 30 tools).

| Test Case | Mô tả | Trạng thái |
|-----------|--------|------------|
| **Valid Input** | File đúng định dạng, kích thước vừa phải. | ⏳ |
| **Invalid Input** | File sai định dạng (vd: upload .exe vào tool PDF). | ⏳ |
| **Corrupted File** | File đúng đuôi nhưng nội dung hỏng. | ⏳ |
| **Empty File** | File 0KB. | ⏳ |
| **Large File** | File > 100MB (hoặc giới hạn max của browser). | ⏳ |
| **Cancellation** | Nhấn "Cancel" khi đang xử lý (phải dừng ngay). | ⏳ |
| **Download** | File tải về mở được, đúng định dạng. | ⏳ |

### Các Công Cụ Mới/Vừa Sửa (Cần test kỹ)

#### Text Duplicate Finder
- [ ] Input: File Word có dòng trùng lặp -> Output: Báo cáo đếm đúng số lượng.
- [ ] Input: File Word sạch -> Output: Báo cáo "No duplicates found".
- [ ] Download: File `.txt` đọc được.

#### PDF to Image
- [ ] Input: PDF nhiều trang.
- [ ] Output: Tự động tải file `.zip`.
- [ ] Nội dung Zip: Đủ ảnh, mở được từng ảnh.

#### Split PDF
- [ ] Input: PDF nhiều trang, chọn range hợp lệ.
- [ ] Output: Tự động tải file `.zip`.
- [ ] Nội dung Zip: Đủ các file PDF nhỏ.

#### UI Updates (Mới cập nhật 26/01)
- [x] **Protect PDF**: Check hiển thị text song ngữ và cảnh báo "Coming Soon".
- [x] **Watermark Image**: Check hiển thị text song ngữ và cảnh báo "Coming Soon".

---

## 3. Kiểm Thử Giao Diện & UX (UI/UX)

- [ ] **File Uploader**:
    - [ ] Kéo thả (Drag & Drop) hoạt động mượt.
    - [x] Hiển thị tên file và kích thước file sau khi chọn. (**Đã verify mobile upload zone**)
    - [ ] Nút xóa file hoạt động.
- **Progress Bar**:
    - [ ] Hiển thị % chính xác.
    - [ ] Hiển thị thông báo (Processing page 1/10...).
- **Responsive (Mobile)**:
    - [x] Layout không bị vỡ trên màn hình nhỏ. *(Tested on iPhone 12 layout)*
    - [x] Menu điều hướng hoạt động tốt. *(Tested Mobile Menu)*
- **Navigation**:
    - [x] Các công cụ mới có badge "New". *(Logic fixed & Verified on Mobile Menu)*

---

## 4. Kiểm Thử Đa Trình Duyệt (Cross-Browser)

| Trình duyệt | Kết quả | Ghi chú |
|-------------|---------|---------|
| **Chrome / Edge (Chromium)** | ✅ Pass | Môi trường phát triển chính. |
| **Firefox** | ⏳ Pending | Chú ý: Canvas rendering, Blob support. |
| **Safari (macOS/iOS)** | ⏳ Pending | Chú ý: Web Worker limitations, RAM limit. |

---

## 5. Danh Sách Công Cụ Cần Validate (30 Tools)

### PDF Tools (6)
1. [ ] Compress PDF
2. [ ] PDF to Image
3. [ ] Image to PDF
4. [ ] Merge PDF
5. [ ] Split PDF
6. [ ] Protect PDF

### Image Tools (7)
1. [ ] Compress Image
2. [ ] Resize Image
3. [ ] Crop Image
4. [ ] Convert Image (To PNG/JPG/WEBP)
5. [ ] Rotate Image
6. [ ] Filter Image
7. [ ] Watermark Image

### Word Tools (4)
1. [ ] Word to PDF
2. [ ] Word to Text
3. [ ] Word to HTML
4. [ ] Text Duplicate Finder (New)

### Excel Tools (6)
1. [ ] Excel to PDF
2. [ ] Excel to JSON
3. [ ] Excel to CSV
4. [ ] Excel to HTML
5. [ ] CSV to Excel
6. [ ] JSON to Excel

### Text Tools (8)
1. [ ] Word Counter
2. [ ] Character Counter
3. [ ] Line Counter
4. [ ] Uppercase/Lowercase
5. [ ] Remove Extra Spaces
6. [ ] JSON Formatter
7. [ ] Lorem Ipsum Generator
8. [ ] Text to Speech (check browser support)

---

**Ngày hoàn thành dự kiến**: 14/02/2026
