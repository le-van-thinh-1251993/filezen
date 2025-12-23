# 🔧 Fix Login Issues Trên Vercel

## ⚠️ Vấn Đề: "Too many login attempts" hoặc "Sai password"

### Nguyên Nhân:

1. **Rate Limit Quá Chặt:**
   - Chỉ cho phép 5 attempts trong 10 phút
   - Dễ bị chặn khi test nhiều lần

2. **Password Khác Nhau:**
   - Local và Production có thể dùng database khác nhau
   - User trong production database có thể có password khác

---

## ✅ Giải Pháp

### 1. Tăng Rate Limit (Đã Fix)

Đã tăng từ **5 → 10 attempts** trong 10 phút.

**Sau khi deploy:**
- Đợi 10 phút để rate limit reset
- Hoặc đợi Vercel deploy code mới

---

### 2. Kiểm Tra User Trong Production Database

**Cách 1: Dùng Prisma Studio**

1. **Set DATABASE_URL:**
   ```powershell
   $env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
   ```

2. **Mở Prisma Studio:**
   ```bash
   npx prisma studio
   ```

3. **Kiểm tra:**
   - Mở `http://localhost:5555`
   - Click vào table `users`
   - Xem có user nào không
   - Xem email và passwordHash

---

### 3. Tạo User Mới Trong Production Database

**Cách 1: Dùng Script**

1. **Set DATABASE_URL:**
   ```powershell
   $env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
   ```

2. **Chạy script tạo user:**
   ```bash
   npx tsx scripts/create-test-user.ts
   ```

3. **Hoặc set email/password:**
   ```powershell
   $env:TEST_EMAIL="your-email@example.com"
   $env:TEST_PASSWORD="YourPassword123!"
   npx tsx scripts/create-test-user.ts
   ```

---

### 4. Reset Password Cho User Có Sẵn

**Nếu user đã tồn tại nhưng quên password:**

1. **Dùng Prisma Studio:**
   - Mở `http://localhost:5555`
   - Tìm user trong table `users`
   - Xóa `password_hash` (set thành NULL)
   - Hoặc tạo password mới bằng script

2. **Hoặc dùng script encode password:**
   ```bash
   node encode-pass.js
   ```
   Copy password hash và update vào database.

---

## 🆘 Nếu Vẫn Lỗi

### Kiểm Tra:

1. **User có tồn tại trong production database không?**
   - Dùng Prisma Studio để kiểm tra

2. **Password hash có đúng không?**
   - Local và production có thể khác nhau
   - Tạo user mới trong production database

3. **Rate limit đã reset chưa?**
   - Đợi 10 phút
   - Hoặc đợi Vercel deploy code mới (rate limit tăng lên 10)

---

## 📋 Checklist

- [ ] Đã kiểm tra user trong production database
- [ ] Đã tạo user mới hoặc reset password
- [ ] Đã đợi rate limit reset (10 phút)
- [ ] Đã đợi Vercel deploy code mới
- [ ] Đã test lại login

