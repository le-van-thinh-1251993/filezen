# 🚂 Railway Compatibility Notes

## ✅ Đã Fix Các Vấn Đề Với Railway

### 1. File System (Temp Directory)
**Vấn đề:** Railway/Vercel serverless không có persistent file system.

**Giải pháp:** Code đã được update để:
- Dùng `/tmp` (ephemeral storage) trên Railway/Vercel
- Fallback về `process.cwd()/temp` cho local development
- Tự động detect môi trường qua `RAILWAY_ENVIRONMENT` hoặc `VERCEL`

**File đã fix:**
- `src/app/api/pdf/to-text/route.ts` - `extractTextFromPdfWithOCRspace()`

### 2. OCR.space API Key
**Đã thêm API key mặc định:** `K88154587388957`

**Files đã update:**
- `src/app/api/tools/image/ocr-space/route.ts`
- `src/lib/ocr-space-helper.ts`
- `src/app/api/pdf/to-text/route.ts`

### 3. Environment Variables
**Cần thêm trên Railway:**
```env
OCR_SPACE_API_KEY=K88154587388957
```

**Cần thêm trên Vercel:**
- Xem `docs/VERCEL_ENV_SETUP.md` - đã có `OCR_SPACE_API_KEY`

## 🔍 Code Changes

### Temp Directory Fix
```typescript
// Before (có thể lỗi trên Railway):
const TEMP_DIR = path.join(process.cwd(), "temp");

// After (Railway-compatible):
const TEMP_DIR = process.env.RAILWAY_ENVIRONMENT || process.env.VERCEL 
  ? path.join(os.tmpdir(), "ocr-temp")
  : path.join(process.cwd(), "temp");
```

## ✅ Checklist Deploy Railway

- [ ] Thêm `OCR_SPACE_API_KEY=K88154587388957` vào Railway environment variables
- [ ] Thêm các env vars khác (DATABASE_URL, REDIS_URL, etc.)
- [ ] Deploy và check logs
- [ ] Test OCR.space API hoạt động

## 🧪 Test Sau Khi Deploy

1. **Test Image to Text với OCR.space:**
   - Vào `/tools/image/image-to-text`
   - Chọn engine: "OCR.space"
   - Upload image và test

2. **Test PDF to Text với scanned PDF:**
   - Upload scanned PDF (không có text layer)
   - Code sẽ tự động dùng OCR.space fallback

3. **Check Logs:**
   - Railway logs không có lỗi về file system
   - OCR.space API calls thành công

## 📝 Notes

- Railway có ephemeral file system, files trong `/tmp` sẽ bị xóa sau mỗi request
- Code đã handle cleanup temp files tự động
- OCR.space API key đã được set mặc định, nhưng nên thêm vào env vars để dễ quản lý

### 4. Package Lock File Sync
**Vấn đề:** `npm ci` yêu cầu package-lock.json phải sync hoàn toàn với package.json.

**Giải pháp:** Đã thay `npm ci` bằng `npm install` trong `nixpacks.toml` để tránh lỗi sync.

**File đã fix:**
- `nixpacks.toml` - Changed from `npm ci` to `npm install`

