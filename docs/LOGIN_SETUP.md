# Login & Authentication Setup

Hướng dẫn setup và sử dụng hệ thống đăng nhập.

---

## ✅ Đã hoàn thành

### 1. Login/Register với Email & Password
- ✅ API `/api/auth/login` - Đăng nhập
- ✅ API `/api/auth/register` - Đăng ký
- ✅ API `/api/auth/logout` - Đăng xuất
- ✅ Session management với cookies
- ✅ Rate limiting cho login
- ✅ Password hashing (Argon2)
- ✅ UI: `/login` và `/signup` pages

### 2. OAuth Login (Google/Facebook/Microsoft)
- ✅ Database schema: `OAuthAccount` model
- ✅ OAuth library: `src/lib/oauth.ts`
- ✅ API `/api/auth/oauth/[provider]` - Bắt đầu OAuth
- ✅ API `/api/auth/oauth/[provider]/callback` - Xử lý callback
- ✅ UI: Social login buttons

### 3. Security Features
- ✅ CSRF protection (OAuth state)
- ✅ Secure session cookies
- ✅ Token hashing
- ✅ Account linking (nhiều OAuth cho 1 user)

---

## ⚠️ Cần làm NGAY

### 1. Chạy Database Migration (BẮT BUỘC)
```bash
cd multi-tool-online
npx prisma migrate dev --name add_oauth_accounts
npx prisma generate
```

### 2. Setup OAuth Credentials (Optional)
Nếu muốn dùng OAuth, thêm vào `.env`:
```env
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Facebook OAuth (optional)
FACEBOOK_CLIENT_ID=...
FACEBOOK_CLIENT_SECRET=...

# Google OAuth (optional)
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...

# Microsoft OAuth (optional)
MICROSOFT_CLIENT_ID=...
MICROSOFT_CLIENT_SECRET=...
```

**Lưu ý:** OAuth là optional. Login/Register với email & password đã hoạt động ngay!

---

## 🧪 Test nhanh

### Test Email/Password Login
1. Vào `/signup` → Đăng ký tài khoản mới
2. Vào `/login` → Đăng nhập với email/password
3. Kiểm tra đã redirect về trang chủ

### Test OAuth (sau khi setup credentials)
1. Vào `/login` hoặc `/signup`
2. Click "Continue with Google/Facebook/Microsoft"
3. Xác thực với OAuth provider
4. Kiểm tra đã login và redirect về trang chủ

---

## 📝 Tóm tắt

| Tính năng | Trạng thái | Ghi chú |
|-----------|-----------|---------|
| Email/Password Login | ✅ Sẵn sàng | Chỉ cần chạy migration |
| Email/Password Register | ✅ Sẵn sàng | Chỉ cần chạy migration |
| OAuth Login | ⚠️ Cần setup | Cần OAuth credentials |
| Session Management | ✅ Sẵn sàng | Đã implement đầy đủ |
| Security | ✅ Sẵn sàng | Rate limiting, CSRF protection |

---

## 🚀 Bước tiếp theo

1. **Chạy migration** (bắt buộc):
   ```bash
   npx prisma migrate dev --name add_oauth_accounts
   npx prisma generate
   ```

2. **Test login/register** với email & password

3. **Setup OAuth** (nếu cần) - xem `docs/OAUTH_SETUP.md`

4. **Done!** 🎉

---

## 📚 Tài liệu tham khảo

- **OAuth Setup**: Xem `docs/OAUTH_SETUP.md` để setup Google/Facebook/Microsoft OAuth
- **Troubleshooting**: Xem phần Troubleshooting trong `docs/OAUTH_SETUP.md`







