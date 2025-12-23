# 🔍 Debug: Login Không Có Phản Ứng

## ⚠️ Vấn Đề
Có 2 user trong database nhưng khi click đăng nhập trên web không có phản ứng gì.

---

## 🔍 Các Bước Debug

### Bước 1: Kiểm Tra Browser Console (QUAN TRỌNG NHẤT)

1. **Mở Browser DevTools** (F12)
2. **Vào tab "Console"**
3. **Thử đăng nhập**
4. **Xem có lỗi gì không:**

**Các lỗi thường gặp:**
- ❌ `Failed to fetch` → API không thể kết nối
- ❌ `CORS error` → CORS configuration sai
- ❌ `Network error` → Railway không chạy hoặc URL sai
- ❌ `SyntaxError` → Response không phải JSON

**Nếu không có lỗi:**
- Xem có log `[Login] Login successful` không?
- Xem có log `[Login] Login failed` không?

---

### Bước 2: Kiểm Tra Network Tab

1. **Mở Browser DevTools** (F12)
2. **Vào tab "Network"**
3. **Clear network log** (icon xóa)
4. **Thử đăng nhập**
5. **Tìm request `/api/auth/login`**

**Kiểm tra:**

#### A. Request có được gửi không?
- ✅ Có request `/api/auth/login` → Request đã được gửi
- ❌ Không có request → Form submit có vấn đề

#### B. Request Status Code là gì?
- ✅ `200` → API trả về thành công
- ❌ `404` → Route không tồn tại
- ❌ `500` → Server error
- ❌ `CORS error` → CORS configuration sai
- ❌ `Failed` → Không thể kết nối đến server

#### C. Request URL đúng chưa?
- ✅ `https://your-app.railway.app/api/auth/login` → Đúng
- ❌ `http://localhost:3000/api/auth/login` → Sai (nếu đang dùng Railway)

#### D. Request Payload đúng chưa?
Click vào request → Tab "Payload" hoặc "Request":
```json
{
  "email": "your-email@example.com",
  "password": "your-password"
}
```

#### E. Response là gì?
Click vào request → Tab "Response":
- ✅ `{ success: true, data: { user: {...} } }` → Login thành công
- ❌ `{ error: { code: "AUTH_101", message: "Wrong email or password" } }` → Sai email/password
- ❌ `{ error: { code: "AUTH_500", message: "Internal server error" } }` → Server error
- ❌ `Cannot GET /api/auth/login` → Route không tồn tại

---

### Bước 3: Kiểm Tra Railway Logs

1. **Vào Railway Dashboard**: https://railway.app
2. **Click vào service "filezen"**
3. **Vào tab "Logs"**
4. **Thử đăng nhập trên web**
5. **Xem logs mới nhất**

**Tìm các log:**
- ✅ `Request started` → API đã nhận request
- ✅ `Login successful` → Login thành công
- ❌ `Login failed - user not found` → User không tồn tại
- ❌ `Login failed - wrong password` → Password sai
- ❌ `Cannot connect to database` → Database connection lỗi
- ❌ `Cannot connect to Redis` → Redis connection lỗi
- ❌ `Error: ...` → Có lỗi khác

---

### Bước 4: Test API Trực Tiếp

**Mở Browser Console** (F12) và chạy:

```javascript
// Thay email và password bằng thông tin thực tế
fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  credentials: 'include',
  body: JSON.stringify({
    email: 'your-email@example.com',  // Thay bằng email thực tế
    password: 'your-password'          // Thay bằng password thực tế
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

**Kết quả mong đợi:**
- ✅ `{ success: true, data: { user: {...} } }` → Login thành công
- ❌ `{ error: { code: "AUTH_101", message: "Wrong email or password" } }` → Sai email/password
- ❌ `Failed to fetch` → Không thể kết nối đến server

---

### Bước 5: Kiểm Tra User Trong Database

**Trong Prisma Studio** (http://localhost:5555):

1. **Click vào tab "User"**
2. **Xem 2 user có:**
   - ✅ `passwordHash` có giá trị không? (không null)
   - ✅ `email` đúng chưa?
   - ✅ `role` là gì?

**Nếu `passwordHash` là null:**
- User này là OAuth user (đăng nhập bằng Google/Facebook)
- Không thể đăng nhập bằng email/password
- Cần tạo user mới với password

---

### Bước 6: Kiểm Tra Environment Variables Trên Railway

Vào **Railway Dashboard** → **Service** → **Variables** và kiểm tra:

- [ ] `DATABASE_URL` đã được set (không phải placeholder)
- [ ] `REDIS_URL` đã được set (không phải placeholder)
- [ ] `SESSION_SECRET` đã được set (không phải `<tạo-random-32-char-secret>`)
- [ ] `NODE_ENV=production`
- [ ] Tất cả S3 variables đã được set

**Nếu `SESSION_SECRET` vẫn là placeholder:**
1. Tạo random secret: `t65dIV7b4xWERcljMNiQefKLGHO3szny`
2. Update trong Railway Variables
3. Redeploy service

---

### Bước 7: Kiểm Tra Railway Service Status

1. **Vào Railway Dashboard**
2. **Xem service "filezen" có "Online" không?**
   - ✅ Online → Service đang chạy
   - ❌ Offline → Service không chạy, cần restart

3. **Xem URL của service:**
   - Copy URL (ví dụ: `https://filezen-production.up.railway.app`)
   - Mở URL trong browser
   - Xem có load được không?

---

## 🎯 Các Nguyên Nhân Thường Gặp

### 1. SESSION_SECRET Chưa Được Set Đúng

**Triệu chứng:**
- Login không có phản ứng
- Railway logs không có lỗi rõ ràng

**Giải pháp:**
1. Vào Railway → Variables
2. Tìm `SESSION_SECRET`
3. Thay bằng: `t65dIV7b4xWERcljMNiQefKLGHO3szny`
4. Redeploy

---

### 2. User Không Có Password Hash

**Triệu chứng:**
- Login trả về "Wrong email or password"
- User trong database có `passwordHash = null`

**Giải pháp:**
1. Tạo user mới với password:
   ```bash
   npx tsx scripts/create-test-user.ts
   ```
2. Hoặc đổi password cho user hiện tại (cần code để hash password)

---

### 3. Railway Service Không Chạy

**Triệu chứng:**
- Browser console: `Failed to fetch`
- Network tab: Request failed
- Railway dashboard: Service offline

**Giải pháp:**
1. Vào Railway Dashboard
2. Click "Redeploy"
3. Đợi deploy xong
4. Kiểm tra logs

---

### 4. CORS Error

**Triệu chứng:**
- Browser console: `CORS error`
- Network tab: Request bị block

**Giải pháp:**
1. Kiểm tra `ALLOWED_ORIGINS` trong Railway Variables
2. Thêm domain của bạn vào `ALLOWED_ORIGINS`
3. Redeploy

---

### 5. Database Connection Error

**Triệu chứng:**
- Railway logs: `Cannot connect to database`
- API trả về 500 error

**Giải pháp:**
1. Kiểm tra `DATABASE_URL` đúng chưa
2. Kiểm tra Neon database có bị suspended không
3. Resume database nếu cần

---

## ✅ Checklist Debug

- [ ] Đã mở Browser Console (F12) và xem có lỗi không
- [ ] Đã kiểm tra Network tab và xem request `/api/auth/login`
- [ ] Đã kiểm tra Railway logs
- [ ] Đã test API trực tiếp trong console
- [ ] Đã kiểm tra user trong Prisma Studio có `passwordHash` không
- [ ] Đã kiểm tra `SESSION_SECRET` trên Railway
- [ ] Đã kiểm tra Railway service status

---

## 🆘 Nếu Vẫn Không Hoạt Động

1. **Copy toàn bộ logs từ Browser Console** và gửi cho tôi
2. **Copy response từ Network tab** (request `/api/auth/login`)
3. **Copy Railway logs** (những dòng mới nhất)
4. **Cho tôi biết:**
   - Railway URL là gì?
   - Email bạn đang dùng để login?
   - User trong database có `passwordHash` không?

---

## 📝 Test User Credentials

Sau khi tạo user test:

```
Email: test@example.com
Password: Test123!@#
```

**Lưu ý:** Đổi password sau khi test xong!

