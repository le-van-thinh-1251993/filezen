# ✅ Kiểm Tra User Trong Database

## 📋 Các Bước Kiểm Tra

### Bước 1: Kiểm Tra Tab "User" Trong Prisma Studio

1. **Trong Prisma Studio** (đang mở tại http://localhost:5555)
2. **Click vào tab "User"** (bên cạnh tab "Session")
3. **Xem có user nào không:**
   - Nếu có user → Ghi lại email và kiểm tra có `passwordHash` không
   - Nếu không có user → Cần tạo user mới

---

### Bước 2: Tạo User Test (Nếu Chưa Có)

**Cách 1: Dùng Script (Khuyến Nghị)**

Mở terminal mới (giữ Prisma Studio chạy) và chạy:

```bash
cd "D:\Web tools\multi-tool-online"
npx tsx scripts/create-test-user.ts
```

**Kết quả mong đợi:**
```
Creating test user...
Email: test@example.com
Hashing password...
Creating user...
✅ User created successfully!
User ID: <uuid>
Email: test@example.com
Role: user

📝 Login Credentials:
Email: test@example.com
Password: Test123!@#
```

**Nếu user đã tồn tại:**
```
⚠️ User already exists: test@example.com
User ID: <uuid>
```

---

**Cách 2: Tạo Trong Prisma Studio**

1. **Click vào tab "User"**
2. **Click "Add record"**
3. **Điền thông tin:**
   - `id`: (để trống - tự động tạo UUID)
   - `email`: `test@example.com`
   - `passwordHash`: (cần hash trước - xem bên dưới)
   - `role`: `user`
   - `locale`: `en`
   - `createdAt`: (để trống - tự động)
   - `updatedAt`: (để trống - tự động)

**⚠️ Lưu ý:** `passwordHash` cần được hash bằng Argon2. Không thể nhập plain password. Nên dùng script thay vì tạo thủ công.

---

### Bước 3: Kiểm Tra User Có Password Hash

1. **Trong Prisma Studio**, click vào tab "User"
2. **Click vào user** để xem chi tiết
3. **Kiểm tra:**
   - ✅ Có `passwordHash` không? (phải có giá trị, không null)
   - ✅ `email` đúng chưa?
   - ✅ `role` là gì? (`user`, `admin`, hoặc `super_admin`)

**Nếu `passwordHash` là null:**
- User này là OAuth user (đăng nhập bằng Google/Facebook)
- Không thể đăng nhập bằng email/password
- Cần tạo user mới với password

---

## 🔍 Phân Tích Sessions Hiện Tại

Từ Prisma Studio, bạn thấy:
- **33 sessions** trong database
- Tất cả đều thuộc về **1 user** (userId: `c4a61418-5dad-45da-965a...`)

**Điều này có nghĩa:**
- ✅ Database hoạt động tốt
- ✅ Session creation hoạt động
- ✅ Có ít nhất 1 user đã đăng nhập nhiều lần

**Bước tiếp theo:**
1. Kiểm tra tab "User" để xem user đó là ai
2. Nếu user đó có `passwordHash` → Dùng email đó để đăng nhập
3. Nếu user đó không có `passwordHash` → Tạo user mới

---

## 🧪 Test Login Sau Khi Có User

Sau khi có user trong database:

1. **Mở ứng dụng** (Railway URL hoặc localhost:3000)
2. **Vào trang login**: `/login`
3. **Đăng nhập với:**
   - Email: (email của user trong database)
   - Password: (nếu tạo bằng script: `Test123!@#`)

**Nếu login thành công:**
- ✅ Redirect về trang chủ
- ✅ Header hiển thị user info
- ✅ Có thể truy cập protected routes

**Nếu login thất bại:**
- Xem Browser Console (F12) để xem lỗi
- Xem Network tab để xem API response
- Xem Railway logs để xem server errors

---

## 📝 Checklist

- [ ] Đã mở Prisma Studio tại http://localhost:5555
- [ ] Đã kiểm tra tab "User"
- [ ] Đã xác định có user nào trong database
- [ ] Đã kiểm tra user có `passwordHash` không
- [ ] Đã tạo user test (nếu chưa có)
- [ ] Đã test login với credentials đúng

---

## 🆘 Troubleshooting

### Không thấy tab "User"

**Nguyên nhân:** Database migrations chưa chạy

**Giải pháp:**
```bash
npx prisma migrate deploy
```

Sau đó refresh Prisma Studio (F5).

---

### User có nhưng không login được

**Kiểm tra:**
1. `passwordHash` có giá trị không? (không null)
2. Password đúng chưa?
3. Railway logs có lỗi gì không?
4. `SESSION_SECRET` đã được set trên Railway chưa?

---

### Tạo user trong Prisma Studio nhưng không login được

**Nguyên nhân:** `passwordHash` chưa được hash đúng

**Giải pháp:**
- Dùng script `create-test-user.ts` thay vì tạo thủ công
- Script sẽ tự động hash password bằng Argon2

