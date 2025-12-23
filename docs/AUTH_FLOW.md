# Authentication Flow (iLovePDF Style)

## 🎯 Tổng quan

Hệ thống sử dụng **Hybrid Authentication** giống iLovePDF:

- ✅ **Email + Password** - Đăng ký/đăng nhập truyền thống
- ✅ **Social Login** - Google, Facebook, Microsoft
- ✅ **1 account - nhiều entry point** - Cùng email có thể login bằng nhiều cách
- ✅ **Auto sign up** - Không cần đăng ký trước khi login social

---

## 📋 Flow chi tiết

### 1️⃣ SIGN UP (Đăng ký)

**Entry point:**
- Click "Sign up" button
- Hoặc: Dùng tool → bị giới hạn → popup đăng nhập

**Flow:**
1. User nhập: Email + Password
2. Backend:
   - Validate email chưa tồn tại
   - Hash password (Argon2)
   - Tạo user với `passwordHash`
3. Login tự động sau khi đăng ký
4. Redirect về:
   - Trang tool đang dùng (nếu có `returnUrl`)
   - Hoặc Dashboard (`/`)

**UX:** Mượt mà, không đá user ra ngoài

---

### 2️⃣ LOG IN (Email / Password)

**Flow:**
1. User nhập email + password
2. Backend:
   - Check user tồn tại
   - Verify password hash
   - Tạo session + cookie
3. Redirect về:
   - Trang trước đó (nếu có `returnUrl`)
   - Hoặc Dashboard (`/`)

---

### 3️⃣ SIGN IN WITH GOOGLE / FACEBOOK / MICROSOFT

**Flow OAuth (OAuth 2.0):**
1. User click "Continue with Google/Facebook/Microsoft"
2. Redirect sang OAuth Provider
3. User approve
4. Provider trả về: `email`, `provider_id`, `name`, `picture`
5. Backend xử lý (xem logic bên dưới)
6. Login + redirect về trang trước đó

**👉 Không có màn "bạn chưa có tài khoản" – auto tạo luôn**

---

## 🧠 Logic Backend (Quan trọng)

### OAuth Flow Logic:

```typescript
IF OAuth account exists (same provider + providerAccountId)
  → Login directly

ELSE IF user exists (same email)
  → Link OAuth account to existing user
  → Login

ELSE
  → Auto sign up (create new user + OAuth account)
  → Login
```

### Ví dụ thực tế:

**Case 1:** User đăng ký với email/password
- Tạo user với `email: "user@example.com"`, `passwordHash: "..."`

**Case 2:** User login với Google (cùng email)
- Tìm user theo email → Tìm thấy
- Link Google OAuth account → User có thể login bằng Google hoặc email/password

**Case 3:** User login với Facebook (email khác)
- Không tìm thấy user → Tạo user mới với Facebook OAuth

**Case 4:** User login Google lần 2
- Tìm OAuth account → Tìm thấy → Login trực tiếp

---

## 🔑 Key Points

### Email là Primary Key
- **1 email = 1 user account**
- Provider chỉ là cách login (user có thể có nhiều providers)

### Account Linking
- Nếu email đã tồn tại → Tự động link OAuth account
- User có thể login bằng:
  - Email/password
  - Google
  - Facebook
  - Microsoft
  - Tất cả đều là **cùng 1 account**

### Auto Sign Up
- Login social → Không cần đăng ký trước
- Tự động tạo account nếu chưa có
- UX mượt mà, không gián đoạn

---

## 🔄 Redirect Flow

### Smart Redirect (iLovePDF style)

**Khi user login:**
1. Lưu `returnUrl` (trang đang ở trước khi login)
2. Sau khi login thành công → Redirect về `returnUrl`
3. Nếu không có `returnUrl` → Redirect về `/`

**Ví dụ:**
- User đang dùng tool `/tools/pdf/merge-pdf`
- Click login → Login thành công → Quay lại `/tools/pdf/merge-pdf`
- **Cảm giác "login xong là được thưởng"**

---

## 📊 Database Schema

### User Model
```prisma
model User {
  id           String         @id
  email        String         @unique  // Primary key
  passwordHash String?                 // Nullable (OAuth users)
  role         String
  locale       String
  oauthAccounts OAuthAccount[]
}
```

### OAuthAccount Model
```prisma
model OAuthAccount {
  id                String   @id
  userId            String   // Foreign key to User
  provider          String   // 'google', 'facebook', 'microsoft'
  providerAccountId String   // ID from OAuth provider
  email             String?
  name              String?
  picture           String?
  
  @@unique([provider, providerAccountId])
}
```

---

## 🎨 UX Tricks (Đáng học từ iLovePDF)

1. **Không ép login ngay từ đầu**
   - User có thể dùng tool mà không cần login
   - Chỉ chặn khi cần export/download

2. **Sau login → quay lại đúng tool đang làm**
   - Lưu `returnUrl` trước khi login
   - Redirect về đúng vị trí sau login

3. **Auto sign up với social login**
   - Không cần form đăng ký
   - Click "Continue with Google" → Done

---

## 🔐 Security Features

- ✅ **CSRF Protection** - OAuth state
- ✅ **Secure Cookies** - HttpOnly, Secure, SameSite
- ✅ **Token Hashing** - Session tokens được hash
- ✅ **Rate Limiting** - Chống brute force
- ✅ **Password Hashing** - Argon2

---

## 📝 Implementation Notes

### Files liên quan:
- `src/lib/oauth.ts` - OAuth logic
- `src/app/api/auth/oauth/[provider]/route.ts` - OAuth initiation
- `src/app/api/auth/oauth/[provider]/callback/route.ts` - OAuth callback
- `src/app/api/auth/login/route.ts` - Email/password login
- `src/app/api/auth/register/route.ts` - Email/password register
- `src/components/SocialLoginButton.tsx` - Social login buttons

### Logic chính:
- `findOrCreateOAuthUser()` - Xử lý OAuth account linking
- Email là primary key
- Auto sign up khi login social

---

## ✅ Checklist

- [x] Email + Password login/register
- [x] OAuth login (Google/Facebook/Microsoft)
- [x] Account linking (cùng email)
- [x] Auto sign up với social login
- [x] Smart redirect (quay về trang trước)
- [x] Session management
- [x] Security features

---

## 🚀 Next Steps (Optional)

- [ ] Forgot password flow
- [ ] Email verification
- [ ] Two-factor authentication
- [ ] Account deletion







