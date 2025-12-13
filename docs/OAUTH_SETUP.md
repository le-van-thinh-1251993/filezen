# OAuth Setup Guide

Hướng dẫn thiết lập OAuth authentication cho Google, Facebook, và Microsoft.

---

## 1. Database Migration

Chạy migration để thêm bảng `oauth_accounts`:

```bash
npx prisma migrate dev --name add_oauth_accounts
npx prisma generate
```

---

## 2. Environment Variables

Thêm các biến môi trường sau vào file `.env`:

```env
# Base URL của ứng dụng
NEXT_PUBLIC_BASE_URL=http://localhost:3000

# Google OAuth (optional)
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

# Facebook OAuth (optional)
FACEBOOK_CLIENT_ID=your_facebook_app_id
FACEBOOK_CLIENT_SECRET=your_facebook_app_secret

# Microsoft OAuth (optional)
MICROSOFT_CLIENT_ID=your_microsoft_client_id
MICROSOFT_CLIENT_SECRET=your_microsoft_client_secret
```

---

## 3. Setup OAuth Providers

### Facebook OAuth (Quick Setup)

#### Bước 1: Tạo Facebook App
1. Truy cập [Facebook Developers](https://developers.facebook.com/)
2. Click **"My Apps"** > **"Create App"**
3. Ở trang **"App details"**:
   - **App name**: `Multi-Tool Online` (tối đa 30 ký tự)
   - **App contact email**: Email của bạn
   - Click **"Next"**
4. Ở trang **"Use cases"**, chọn **"Consumer"** hoặc **"Business"**
5. Hoàn tất các bước còn lại

#### Bước 2: Thêm Facebook Login
1. Vào dashboard của app
2. Tìm **"Products"** > **"Facebook Login"** > **"Set Up"**
3. Chọn **"Web"** platform

#### Bước 3: Cấu hình Settings
1. **Settings** > **Basic**:
   - Copy **App ID** → `FACEBOOK_CLIENT_ID`
   - Copy **App Secret** → `FACEBOOK_CLIENT_SECRET`
   - Thêm **App Domains**: `localhost` (hoặc để trống)
2. **Products** > **Facebook Login** > **Settings**:
   - Thêm **Valid OAuth Redirect URIs**:
     ```
     http://localhost:3000/api/auth/oauth/facebook/callback
     ```
   - Scroll xuống **"Permissions and Features"**:
     - ✅ Enable **email** (bắt buộc)
     - ✅ Enable **public_profile** (bắt buộc)
3. Click **"Save Changes"** ở tất cả các chỗ

#### Bước 4: Thêm vào .env
```env
NEXT_PUBLIC_BASE_URL=http://localhost:3000
FACEBOOK_CLIENT_ID=your_app_id
FACEBOOK_CLIENT_SECRET=your_app_secret
```

#### Bước 5: Restart và Test
```bash
npm run dev
```
Vào `http://localhost:3000/login` → Click "Continue with Facebook"

---

### Google OAuth

1. Truy cập [Google Cloud Console](https://console.cloud.google.com/)
2. Tạo project mới hoặc chọn project hiện có
3. Vào **APIs & Services** > **Credentials**
4. Click **Create Credentials** > **OAuth client ID**
5. Chọn **Web application**
6. Thêm **Authorized redirect URIs**:
   - Development: `http://localhost:3000/api/auth/oauth/google/callback`
   - Production: `https://yourdomain.com/api/auth/oauth/google/callback`
7. Copy **Client ID** và **Client Secret** vào `.env`

---

### Microsoft OAuth

1. Truy cập [Azure Portal](https://portal.azure.com/)
2. Vào **Azure Active Directory** > **App registrations**
3. Click **New registration**
4. Đặt tên app và chọn **Accounts in any organizational directory and personal Microsoft accounts**
5. Thêm **Redirect URI**:
   - Development: `http://localhost:3000/api/auth/oauth/microsoft/callback`
   - Production: `https://yourdomain.com/api/auth/oauth/microsoft/callback`
6. Vào **Certificates & secrets** > **New client secret**
7. Copy **Application (client) ID** và **Client secret value** vào `.env`

---

## 4. Troubleshooting

### Lỗi: "Facebook OAuth is not configured"
- ✅ Kiểm tra đã thêm `FACEBOOK_CLIENT_ID` và `FACEBOOK_CLIENT_SECRET` vào `.env`
- ✅ Kiểm tra đã restart dev server sau khi thêm env vars

### Lỗi: "Miền của URL này không được đưa vào miền của ứng dụng"
1. Vào **Settings** > **Basic** → Thêm **App Domains**: `localhost`
2. Vào **Products** > **Facebook Login** > **Settings** → Thêm **Valid OAuth Redirect URIs**:
   ```
   http://localhost:3000/api/auth/oauth/facebook/callback
   ```
3. Click **"Save Changes"** và đợi vài giây

### Lỗi: "Ứng dụng này cần ít nhất một supported permission"
1. Vào **Products** > **Facebook Login** > **Settings**
2. Scroll xuống **"Permissions and Features"**
3. Enable:
   - ✅ **email** (bắt buộc)
   - ✅ **public_profile** (bắt buộc)
4. Click **"Save Changes"**

### Lỗi: "Invalid OAuth Redirect URI"
- ✅ Kiểm tra redirect URI trong OAuth provider settings phải khớp chính xác
- ✅ Không có dấu `/` ở cuối
- ✅ Development: `http://localhost:3000/api/auth/oauth/[provider]/callback`

### Lỗi: "Token exchange failed"
- ✅ Kiểm tra Client ID và Client Secret trong `.env`
- ✅ Kiểm tra redirect URI đã được thêm vào OAuth provider settings

---

## 5. Flow hoạt động

1. User click nút "Continue with Google/Facebook/Microsoft"
2. Redirect đến `/api/auth/oauth/[provider]`
3. Server tạo OAuth state và redirect đến OAuth provider
4. User xác thực với OAuth provider
5. OAuth provider redirect về `/api/auth/oauth/[provider]/callback` với authorization code
6. Server exchange code lấy access token
7. Server lấy user info từ OAuth provider
8. Server tìm hoặc tạo user trong database
9. Server tạo session và redirect về trang chủ

---

## 6. Security Features

- **CSRF Protection**: Sử dụng OAuth state để prevent CSRF attacks
- **Secure Cookies**: Session cookies được set với HttpOnly, Secure (production), và SameSite=Lax
- **Token Hashing**: Session tokens được hash trước khi lưu vào database

---

## 7. User Account Linking

- Nếu user đã có account với email từ OAuth provider, OAuth account sẽ được link với user hiện tại
- Nếu chưa có account, user mới sẽ được tạo (không có password)
- User có thể có nhiều OAuth accounts (Google, Facebook, Microsoft) link với cùng một account

---

## 8. Production Setup

Khi deploy lên production:

1. Thêm redirect URI production vào OAuth provider:
   ```
   https://yourdomain.com/api/auth/oauth/[provider]/callback
   ```

2. Cập nhật `.env`:
   ```env
   NEXT_PUBLIC_BASE_URL=https://yourdomain.com
   ```

3. Submit App Review (Facebook/Google/Microsoft) nếu muốn public

---

## 9. Lưu ý

- **OAuth là OPTIONAL**: Bạn có thể dùng login/register với email & password mà không cần OAuth
- **Development Mode**: Chỉ có thể login với admin/developer accounts hoặc test users
- **Live Mode**: Cần submit App Review để public users có thể login
