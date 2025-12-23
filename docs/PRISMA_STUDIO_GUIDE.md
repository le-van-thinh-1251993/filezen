# 🗄️ Hướng Dẫn Chạy Prisma Studio

Prisma Studio là GUI để xem và quản lý database. Mở tại `http://localhost:5555`.

---

## 🚀 Cách Chạy Prisma Studio

### Cách 1: Chạy Trực Tiếp (Nếu có .env)

```bash
npx prisma studio
```

**Lưu ý:** Cần có `DATABASE_URL` trong file `.env` hoặc environment variables.

---

### Cách 2: Chạy Với Script (Khuyến Nghị)

**Windows PowerShell:**
```powershell
.\scripts\run-prisma-studio.ps1
```

Script sẽ tự động:
- ✅ Set `DATABASE_URL` từ Neon
- ✅ Chuyển đến thư mục project
- ✅ Chạy Prisma Studio

---

### Cách 3: Set DATABASE_URL Thủ Công

**Windows PowerShell:**
```powershell
$env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
npx prisma studio
```

**Windows CMD:**
```cmd
set DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
npx prisma studio
```

**Mac/Linux:**
```bash
export DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
npx prisma studio
```

---

## ✅ Sau Khi Chạy

1. **Mở browser** và truy cập: `http://localhost:5555`
2. **Xem các tables:**
   - `User` - Danh sách users
   - `Session` - Sessions đang active
   - `File` - Files đã upload
   - `Job` - Jobs trong queue
   - `AuditLog` - Audit logs
   - `OAuthAccount` - OAuth accounts

3. **Tạo user mới:**
   - Click vào table `User`
   - Click **"Add record"**
   - Điền thông tin:
     - `email`: `test@example.com`
     - `passwordHash`: (cần hash trước - xem bên dưới)
     - `role`: `user`
     - `locale`: `en`

---

## 🆘 Troubleshooting

### Lỗi: "Can't reach database server"

**Nguyên nhân:**
- Database bị suspended (Neon)
- `DATABASE_URL` sai
- Internet connection lỗi

**Giải pháp:**
1. Vào **Neon Dashboard**: https://console.neon.tech
2. Kiểm tra database có bị **"Suspended"** không
3. Nếu bị suspended → Click **"Resume"**
4. Đợi vài giây rồi thử lại

---

### Lỗi: "Port 5555 is already in use"

**Nguyên nhân:**
- Port 5555 đã được dùng bởi process khác

**Giải pháp:**
1. **Tìm process đang dùng port:**
   ```powershell
   # Windows
   netstat -ano | findstr :5555
   ```
2. **Kill process:**
   ```powershell
   taskkill /PID <PID> /F
   ```
3. **Hoặc dùng port khác:**
   ```bash
   npx prisma studio --port 5556
   ```

---

### Lỗi: "Environment variable not found: DATABASE_URL"

**Nguyên nhân:**
- `DATABASE_URL` chưa được set

**Giải pháp:**
1. **Kiểm tra file `.env`:**
   ```bash
   # Xem nội dung .env
   cat .env
   ```
2. **Thêm DATABASE_URL vào .env:**
   ```bash
   DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
   ```
3. **Hoặc set trong terminal** (xem Cách 3 ở trên)

---

### Prisma Studio mở nhưng không có tables

**Nguyên nhân:**
- Database migrations chưa chạy

**Giải pháp:**
1. **Chạy migrations:**
   ```bash
   npx prisma migrate deploy
   ```
2. **Refresh Prisma Studio** (F5)

---

### Không thể tạo user trong Prisma Studio

**Nguyên nhân:**
- `passwordHash` cần được hash trước (không thể nhập plain password)

**Giải pháp:**
1. **Dùng script tạo user** (khuyến nghị):
   ```bash
   npx tsx scripts/create-test-user.ts
   ```
2. **Hoặc đăng ký qua UI** tại `/signup`

---

## 💡 Tips

### Xem Logs Trong Prisma Studio

- Click vào bất kỳ table nào
- Xem **"Raw Data"** để xem dữ liệu thô
- Dùng **"Filter"** để tìm kiếm

### Export Data

- Click vào table
- Click **"Export"** (nếu có)
- Hoặc copy data thủ công

### Import Data

- Click **"Add record"**
- Điền thông tin
- Click **"Save"**

---

## 📚 Tài Liệu Tham Khảo

- **Prisma Studio Docs**: https://www.prisma.io/studio
- **Database Setup**: `docs/FREE_DEPLOYMENT_GUIDE.md`
- **Environment Variables**: `ENV_VARS_SUMMARY.md`

