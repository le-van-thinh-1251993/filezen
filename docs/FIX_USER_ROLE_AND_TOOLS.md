# 🔧 Fix User Role và Tool Usage

## ⚠️ Vấn Đề

1. **Role `super_admin` bị mất** sau khi tạo user mới trên email cũ
2. **Chưa sử dụng được tool**

---

## ✅ Fix 1: Giữ Role Khi Update Password

Script `create-test-user.ts` đã được fix để:
- **Nếu user đã tồn tại**: Update password nhưng **giữ role cũ**
- **Nếu user mới**: Có thể set role qua `TEST_ROLE` env var

### Cách Sử Dụng:

```powershell
# Set DATABASE_URL
$env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Update password (giữ role cũ)
$env:TEST_EMAIL="your-email@example.com"
$env:TEST_PASSWORD="YourPassword123!"
npx tsx scripts/create-test-user.ts
```

---

## ✅ Fix 2: Update Role Cho User Hiện Có

Dùng script mới `update-user-role.ts`:

```powershell
# Set DATABASE_URL
$env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"

# Update role
$env:TEST_EMAIL="your-email@example.com"
$env:TEST_ROLE="super_admin"
npx tsx scripts/update-user-role.ts
```

**Các role hợp lệ:**
- `user` - User thường
- `admin` - Admin
- `super_admin` - Super admin

---

## ✅ Fix 3: Kiểm Tra Tool Usage

### Vấn Đề Có Thể:

1. **Frontend check auth** - Cần login để dùng tool
2. **API error** - Check browser console (F12)
3. **Session expired** - Cần login lại

### Cách Kiểm Tra:

1. **Mở Browser Console (F12)**
2. **Thử upload file hoặc dùng tool**
3. **Xem lỗi trong Console tab**
4. **Xem Network tab** - Check API requests có lỗi không

### Nếu Lỗi "Unauthorized":

- **Logout và login lại**
- **Kiểm tra cookie có được set không** (Application tab → Cookies)
- **Kiểm tra `/api/auth/me` trả về user không**

---

## 📋 Checklist

- [ ] Đã update role cho user (dùng `update-user-role.ts`)
- [ ] Đã logout và login lại
- [ ] Đã kiểm tra `/api/auth/me` trả về đúng role
- [ ] Đã test upload file
- [ ] Đã test dùng tool
- [ ] Đã check browser console không có lỗi

---

## 🆘 Nếu Vẫn Không Dùng Được Tool

1. **Kiểm tra Browser Console:**
   - Mở F12 → Console tab
   - Tìm lỗi khi dùng tool
   - Copy lỗi và gửi cho tôi

2. **Kiểm tra Network Tab:**
   - Mở F12 → Network tab
   - Thử dùng tool
   - Xem request nào bị lỗi
   - Click vào request → Xem Response

3. **Kiểm tra Session:**
   ```javascript
   // Trong browser console
   fetch('/api/auth/me', { credentials: 'include' })
     .then(r => r.json())
     .then(data => console.log('User:', data));
   ```

---

## 💡 Quick Fix

Nếu muốn nhanh, làm theo thứ tự:

1. **Update role:**
   ```powershell
   $env:DATABASE_URL="postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require"
   $env:TEST_EMAIL="your-email@example.com"
   $env:TEST_ROLE="super_admin"
   npx tsx scripts/update-user-role.ts
   ```

2. **Logout và login lại** trên Vercel

3. **Test tool** - Phải hoạt động

