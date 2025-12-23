# 🔧 Fix Vercel Build Issues

## ⚠️ Vấn Đề: Lỗi 500 Sau Khi Deploy

Có thể do Prisma Client chưa được generate đúng cách trong build.

---

## ✅ Kiểm Tra Build Command

Vercel sẽ tự động dùng script `build` từ `package.json`:

```json
"build": "prisma generate && next build"
```

**Điều này đúng rồi!** ✅

---

## 🔍 Vấn Đề Có Thể Xảy Ra

### 1. Prisma Generate Cần DATABASE_URL

**Vấn đề:** `prisma generate` có thể cần `DATABASE_URL` để validate schema.

**Giải pháp:**
- `prisma generate` thường không cần DATABASE_URL
- Nhưng nếu có lỗi, có thể cần set `DATABASE_URL` trong build time

### 2. Kiểm Tra Vercel Build Logs

1. **Vào Vercel Dashboard** → Project → **Deployments**
2. **Click vào deployment mới nhất**
3. **Xem "Build Logs"** tab
4. **Tìm:**
   - ✅ `✔ Generated Prisma Client` → OK
   - ❌ `Error: Environment variable not found: DATABASE_URL` → Cần fix
   - ❌ `Error: Prisma schema validation failed` → Cần fix

---

## 🆘 Nếu Build Logs Có Lỗi Prisma

### Fix 1: Thêm DATABASE_URL Vào Build Time

1. **Vào Settings** → **Environment Variables**
2. **Tìm `DATABASE_URL`**
3. **Đảm bảo đã tick:**
   - ✅ Production
   - ✅ Preview
   - ✅ Development
4. **Redeploy**

### Fix 2: Kiểm Tra Build Command

1. **Vào Settings** → **Build & Development Settings**
2. **Kiểm tra "Build Command":**
   - Phải là: `prisma generate && next build`
   - Hoặc: `npm run build` (sẽ dùng script từ package.json)
3. **Nếu trống**, Vercel sẽ tự động dùng `npm run build` → OK

---

## 📋 Checklist Debug

- [ ] Đã xem Build Logs và tìm lỗi Prisma
- [ ] `DATABASE_URL` đã được tick Production trong env vars
- [ ] Build command đúng (`prisma generate && next build`)
- [ ] Đã redeploy sau khi fix
- [ ] Đã xem Function Logs để tìm runtime error

---

## 🔍 Xem Chi Tiết Error Từ Logs

Trong Vercel Logs (right panel), **scroll xuống** để xem toàn bộ error message. Tìm:

- `error:` hoặc `Error:`
- `message:`
- `stack:`

**Copy toàn bộ error message và gửi cho tôi!**

