# 🔧 Fix Lỗi 500 Trên Vercel Sau Khi Thêm Environment Variables

## ⚠️ Vấn Đề: Vẫn lỗi 500 sau khi thêm env vars

---

## 🔍 Bước 1: Kiểm Tra Vercel Logs (QUAN TRỌNG NHẤT)

### Cách xem logs:

1. **Vào Vercel Dashboard** → Project của bạn
2. **Click tab "Logs"** (trên cùng, bên cạnh "Deployments")
3. **Hoặc vào tab "Deployments"** → Click vào deployment mới nhất → Xem "Function Logs"

### Tìm lỗi cụ thể:

**Các lỗi thường gặp:**
- ❌ `Error: Cannot connect to database` → DATABASE_URL sai
- ❌ `Error: Redis connection failed` → REDIS_URL sai
- ❌ `Error: SESSION_SECRET is required` → SESSION_SECRET chưa được set
- ❌ `Error: Missing S3 credentials` → Thiếu S3 env vars
- ❌ `Error: Prisma Client not generated` → Cần chạy `prisma generate`

**Copy lỗi cụ thể và gửi cho tôi để fix chính xác!**

---

## ✅ Bước 2: Kiểm Tra Tất Cả Environment Variables

Vào **Settings** → **Environment Variables** và đảm bảo có **TẤT CẢ** các biến sau:

### Bắt buộc (8 biến):

1. ✅ `DATABASE_URL`
2. ✅ `REDIS_URL`
3. ✅ `S3_ENDPOINT`
4. ✅ `S3_REGION`
5. ✅ `S3_BUCKET`
6. ✅ `S3_ACCESS_KEY_ID`
7. ✅ `S3_SECRET_ACCESS_KEY`
8. ✅ `SESSION_SECRET` ← **QUAN TRỌNG NHẤT!**

### Tùy chọn (2 biến):

9. `NEXT_PUBLIC_BASE_URL`
10. `ALLOWED_ORIGINS`

---

## 🔄 Bước 3: Redeploy Project

**Sau khi thêm env vars, BẮT BUỘC phải redeploy:**

1. **Vào tab "Deployments"**
2. **Tìm deployment mới nhất**
3. **Click "..."** (3 chấm) → **"Redeploy"**
4. **Hoặc** push code mới lên GitHub (Vercel sẽ tự động deploy)

**Lưu ý:** Environment variables chỉ áp dụng sau khi redeploy!

---

## 🧪 Bước 4: Test API Trực Tiếp

Mở browser console (F12) trên trang Vercel và chạy:

```javascript
// Test login API
fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'Test123!@#'
  })
})
.then(r => {
  console.log('Status:', r.status);
  return r.json();
})
.then(data => {
  console.log('Response:', data);
})
.catch(err => {
  console.error('Error:', err);
});
```

**Xem response để biết lỗi cụ thể.**

---

## 🆘 Các Lỗi Thường Gặp Và Cách Fix

### Lỗi 1: "SESSION_SECRET is required"

**Nguyên nhân:** `SESSION_SECRET` chưa được set hoặc giá trị rỗng

**Fix:**
1. Vào **Settings** → **Environment Variables**
2. Tìm `SESSION_SECRET`
3. Đảm bảo có giá trị: `t65dIV7b4xWERcljMNiQefKLGHO3szny`
4. **Redeploy**

---

### Lỗi 2: "Cannot connect to database"

**Nguyên nhân:** `DATABASE_URL` sai hoặc database bị suspended

**Fix:**
1. Kiểm tra `DATABASE_URL` có `-pooler` trong URL không
2. Vào Neon Dashboard → Kiểm tra database status
3. Nếu bị suspended → Click "Resume"
4. **Redeploy**

---

### Lỗi 3: "Redis connection timeout"

**Nguyên nhân:** `REDIS_URL` sai hoặc Upstash bị pause

**Fix:**
1. Kiểm tra `REDIS_URL` bắt đầu bằng `rediss://` (2 chữ s)
2. Vào Upstash Dashboard → Kiểm tra database status
3. Nếu bị pause → Click "Resume"
4. **Redeploy**

---

### Lỗi 4: "Prisma Client not generated"

**Nguyên nhân:** Build không chạy `prisma generate`

**Fix:**
1. Vào **Settings** → **Build & Development Settings**
2. Kiểm tra **"Build Command"**:
   - Phải có: `prisma generate && next build`
   - Hoặc: `npm run build` (nếu package.json có script build)
3. **Redeploy**

---

### Lỗi 5: "Missing S3 credentials"

**Nguyên nhân:** Thiếu một trong các S3 env vars

**Fix:**
1. Kiểm tra có đủ 5 biến S3:
   - `S3_ENDPOINT`
   - `S3_REGION`
   - `S3_BUCKET`
   - `S3_ACCESS_KEY_ID`
   - `S3_SECRET_ACCESS_KEY`
2. **Redeploy**

---

## 📋 Checklist Debug

- [ ] Đã xem Vercel Logs và tìm lỗi cụ thể
- [ ] Đã kiểm tra tất cả 8 biến bắt buộc đã được thêm
- [ ] Đã kiểm tra `SESSION_SECRET` có giá trị (không rỗng)
- [ ] Đã redeploy project sau khi thêm env vars
- [ ] Đã test API trực tiếp trong browser console
- [ ] Đã kiểm tra database status (Neon)
- [ ] Đã kiểm tra Redis status (Upstash)

---

## 💡 Quick Fix Checklist

Nếu vẫn lỗi 500, làm theo thứ tự:

1. ✅ **Xem Vercel Logs** → Tìm lỗi cụ thể
2. ✅ **Kiểm tra SESSION_SECRET** → Phải có giá trị
3. ✅ **Kiểm tra DATABASE_URL** → Phải có `-pooler` trong URL
4. ✅ **Kiểm tra REDIS_URL** → Phải bắt đầu bằng `rediss://`
5. ✅ **Redeploy** → Bắt buộc sau khi thêm env vars
6. ✅ **Đợi deploy xong** → 2-5 phút
7. ✅ **Test lại** → Thử login

---

## 🆘 Nếu Vẫn Lỗi

**Gửi cho tôi:**
1. **Lỗi cụ thể từ Vercel Logs** (copy toàn bộ error message)
2. **Danh sách environment variables** bạn đã thêm (screenshot hoặc list)
3. **Response từ API test** (từ browser console)

Tôi sẽ giúp fix chính xác!

