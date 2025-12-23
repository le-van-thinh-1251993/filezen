# 🔧 Khắc Phục Lỗi Đăng Nhập

## ⚠️ Vấn Đề: Ấn đăng nhập không có gì xảy ra

### 🔍 Các Nguyên Nhân Có Thể

1. **SESSION_SECRET chưa được set đúng** (quan trọng nhất)
2. **Database migrations chưa chạy**
3. **Không có user nào trong database**
4. **Lỗi kết nối database/Redis**
5. **Lỗi trong API response**

---

## ✅ Giải Pháp Từng Bước

### Bước 1: Tạo và Set SESSION_SECRET

**SESSION_SECRET đã được tạo**: `t65dIV7b4xWERcljMNiQefKLGHO3szny`

**Cách thêm vào Railway:**
1. Vào **Railway Dashboard** → **Service "filezen"** → **Variables**
2. Tìm biến `SESSION_SECRET`
3. Click **Edit** (hoặc **Add** nếu chưa có)
4. Thay giá trị `<tạo-random-32-char-secret>` bằng: `t65dIV7b4xWERcljMNiQefKLGHO3szny`
5. Click **Save**
6. **Redeploy** service

**Hoặc tạo mới:**
- **PowerShell**: `-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})`
- **Online**: https://randomkeygen.com/

---

### Bước 2: Chạy Database Migrations

**Kiểm tra migrations đã chạy chưa:**

```bash
# Local (nếu có quyền truy cập database)
npx prisma migrate status
```

**Nếu chưa chạy, chạy migrations:**

```bash
# Local
npx prisma migrate deploy

# Hoặc trên Railway (qua Railway CLI)
railway run npx prisma migrate deploy
```

**Hoặc dùng Prisma Studio để kiểm tra:**

#### Cách 1: Chạy trực tiếp (nếu có DATABASE_URL trong .env)
```bash
npx prisma studio
```

#### Cách 2: Chạy với script (khuyến nghị)
```powershell
# Windows PowerShell
.\scripts\run-prisma-studio.ps1
```

#### Cách 3: Set DATABASE_URL trước khi chạy
```powershell
# Windows PowerShell
$env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
npx prisma studio
```

**Sau khi chạy**, mở http://localhost:5555 và kiểm tra:
- ✅ Có table `User` không?
- ✅ Có table `Session` không?
- ✅ Có user nào trong database không?

**⚠️ Lưu ý:**
- Nếu port 5555 đã được dùng, Prisma Studio sẽ tự động chọn port khác (ví dụ: 5556)
- Xem terminal để biết port chính xác
- Giữ terminal mở để Prisma Studio tiếp tục chạy

---

### Bước 3: Tạo User Test (Nếu chưa có)

**Nếu database trống, tạo user test:**

#### Cách 1: Dùng Prisma Studio
1. Mở `npx prisma studio`
2. Vào table `User`
3. Click **"Add record"**
4. Điền:
   - `email`: `test@example.com`
   - `passwordHash`: (cần hash password trước - xem Cách 2)
   - `role`: `user`
   - `locale`: `en`

#### Cách 2: Dùng Script (Khuyến nghị)

Tạo file `scripts/create-test-user.ts`:

```typescript
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/lib/auth';

const prisma = new PrismaClient();

async function main() {
  const email = 'test@example.com';
  const password = 'Test123!@#';
  
  // Check if user exists
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log('User already exists:', email);
    return;
  }
  
  // Hash password
  const passwordHash = await hashPassword(password);
  
  // Create user
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      role: 'user',
      locale: 'en',
    },
  });
  
  console.log('✅ User created:', user.email);
  console.log('Password:', password);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

**Chạy script:**
```bash
npx tsx scripts/create-test-user.ts
```

#### Cách 3: Dùng API Register

Nếu có trang `/signup`, đăng ký user mới qua UI.

---

### Bước 4: Kiểm Tra Railway Logs

Vào **Railway Dashboard** → **Service** → **Logs** và tìm:

**✅ Logs tốt:**
```
✅ Connected to Redis
✅ Connected to database
Prisma Client generated
```

**❌ Logs lỗi:**
```
❌ Error: Cannot connect to database
❌ Error: Cannot connect to Redis
❌ Error: SESSION_SECRET is required
```

**Nếu thấy lỗi:**
- **Database connection error**: Kiểm tra `DATABASE_URL` đúng chưa
- **Redis connection error**: Kiểm tra `REDIS_URL` đúng chưa
- **SESSION_SECRET error**: Đảm bảo đã set `SESSION_SECRET`

---

### Bước 5: Test API Trực Tiếp

**Mở Browser Console** (F12) và test:

```javascript
// Test login API
fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'test@example.com',
    password: 'Test123!@#'
  })
})
.then(r => r.json())
.then(console.log)
.catch(console.error);
```

**Kết quả mong đợi:**
- ✅ `{ success: true, data: { user: {...} } }` → Login thành công
- ❌ `{ error: { code: "AUTH_101", message: "Wrong email or password" } }` → Sai email/password
- ❌ `{ error: { code: "AUTH_500", message: "Internal server error" } }` → Lỗi server

---

### Bước 6: Kiểm Tra Network Tab

1. Mở **Browser DevTools** (F12)
2. Vào tab **Network**
3. Thử đăng nhập
4. Tìm request `/api/auth/login`
5. Xem:
   - **Status Code**: 200 (OK) hay 500 (Error)?
   - **Response**: Có error message không?
   - **Request Payload**: Email/password đúng chưa?

---

## 🔍 Debug Checklist

- [ ] `SESSION_SECRET` đã được set (không phải placeholder)
- [ ] Database migrations đã chạy (`npx prisma migrate status`)
- [ ] Có ít nhất 1 user trong database
- [ ] Railway logs không có lỗi connection
- [ ] `DATABASE_URL` đúng format (có `-pooler` cho Railway)
- [ ] `REDIS_URL` đúng format (bắt đầu bằng `rediss://`)
- [ ] Test API trực tiếp trong console
- [ ] Kiểm tra Network tab trong DevTools

---

## 🆘 Các Lỗi Thường Gặp

### Lỗi: "Wrong email or password"
**Nguyên nhân:**
- User không tồn tại trong database
- Password sai
- User chưa có `passwordHash` (OAuth user)

**Giải pháp:**
- Tạo user mới hoặc đăng ký qua `/signup`
- Kiểm tra password đúng chưa
- Nếu là OAuth user, dùng OAuth login thay vì password

---

### Lỗi: "Internal server error" (500)
**Nguyên nhân:**
- Database connection lỗi
- Redis connection lỗi
- Lỗi trong code

**Giải pháp:**
1. Kiểm tra Railway logs để xem lỗi cụ thể
2. Kiểm tra `DATABASE_URL` và `REDIS_URL` đúng chưa
3. Kiểm tra database migrations đã chạy chưa

---

### Lỗi: "Cannot read property 'user' of null"
**Nguyên nhân:**
- Session không được tạo đúng
- Cookie không được set

**Giải pháp:**
- Kiểm tra `SESSION_SECRET` đã set chưa
- Kiểm tra cookie có được set trong Network tab không
- Kiểm tra domain/subdomain có đúng không

---

### Login thành công nhưng không redirect
**Nguyên nhân:**
- JavaScript error
- `returnUrl` không đúng

**Giải pháp:**
- Mở Browser Console (F12) xem có error không
- Kiểm tra `window.location.href` có được set không

---

## 📝 Test User Credentials

Sau khi tạo user test, dùng credentials này:

```
Email: test@example.com
Password: Test123!@#
```

**Lưu ý:** Đổi password sau khi test xong!

---

## ✅ Sau Khi Fix

1. ✅ Login thành công
2. ✅ Redirect về trang chủ
3. ✅ Header hiển thị user info
4. ✅ Có thể truy cập protected routes

---

## 📚 Tài Liệu Tham Khảo

- **Login Setup**: `docs/LOGIN_SETUP.md`
- **Auth Flow**: `docs/AUTH_FLOW.md`
- **Environment Variables**: `ENV_VARS_SUMMARY.md`
- **Railway Setup**: `RAILWAY_ENV_SETUP.md`

