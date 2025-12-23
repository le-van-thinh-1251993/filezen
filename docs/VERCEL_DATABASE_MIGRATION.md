# 🗄️ Chạy Database Migrations Trên Vercel

## ⚠️ Lỗi: `The column users.reset_password_token does not exist`

**Nguyên nhân:** Database chưa có schema mới nhất. Cần chạy Prisma migrations.

---

## ✅ Cách Fix: Chạy Migrations

### Cách 1: Chạy Từ Local (Khuyến Nghị)

1. **Set DATABASE_URL** (từ Vercel env vars):
   ```powershell
   # Windows PowerShell
   $env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
   ```

2. **Chạy migrations:**
   ```bash
   npx prisma migrate deploy
   ```

3. **Verify:**
   ```bash
   npx prisma migrate status
   ```
   Phải thấy: `✅ All migrations have been applied`

---

### Cách 2: Dùng Prisma Studio (Kiểm Tra)

1. **Set DATABASE_URL:**
   ```powershell
   $env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
   ```

2. **Mở Prisma Studio:**
   ```bash
   npx prisma studio
   ```

3. **Kiểm tra table `users`:**
   - Mở `http://localhost:5555`
   - Click vào table `users`
   - Xem có column `reset_password_token` và `reset_password_expires` không

---

### Cách 3: Chạy Từ Vercel (Nếu Có Vercel CLI)

1. **Cài Vercel CLI:**
   ```bash
   npm i -g vercel
   ```

2. **Login:**
   ```bash
   vercel login
   ```

3. **Link project:**
   ```bash
   vercel link
   ```

4. **Pull env vars:**
   ```bash
   vercel env pull .env.local
   ```

5. **Chạy migrations:**
   ```bash
   npx prisma migrate deploy
   ```

---

## 📋 Checklist Sau Khi Chạy Migrations

- [ ] Đã chạy `npx prisma migrate deploy`
- [ ] Không có lỗi khi chạy
- [ ] Đã verify bằng `npx prisma migrate status`
- [ ] Đã test lại login trên Vercel
- [ ] Không còn lỗi `column does not exist`

---

## 🆘 Nếu Vẫn Lỗi

### Kiểm Tra Database Connection

1. **Test connection:**
   ```bash
   npx prisma db pull
   ```
   Nếu lỗi → DATABASE_URL sai hoặc database bị suspended

2. **Kiểm tra Neon Dashboard:**
   - Vào https://console.neon.tech
   - Tìm project của bạn
   - Nếu bị "Suspended" → Click "Resume"
   - Đợi vài giây rồi thử lại

---

## ✅ Sau Khi Fix

1. **Redeploy Vercel** (nếu cần)
2. **Test login** → Phải hoạt động
3. **Kiểm tra logs** → Không còn lỗi database

