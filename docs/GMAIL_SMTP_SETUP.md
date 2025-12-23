# 📧 Setup Gmail SMTP - Hướng dẫn chi tiết

Hướng dẫn setup Gmail SMTP để gửi email reset password.

## ⚠️ Lưu ý quan trọng

- Gmail có giới hạn: **500 emails/ngày** cho tài khoản miễn phí
- Cần bật **2-Factor Authentication** (2FA)
- Phải dùng **App Password**, không dùng mật khẩu thường

---

## 📋 Bước 1: Bật 2-Factor Authentication

1. Vào https://myaccount.google.com/security
2. Tìm mục **"2-Step Verification"**
3. Click **"Get started"** và làm theo hướng dẫn
4. Xác thực bằng số điện thoại hoặc email phụ

---

## 🔑 Bước 2: Tạo App Password

1. Vào https://myaccount.google.com/apppasswords
   - Hoặc: Google Account → Security → 2-Step Verification → App passwords
2. Chọn app: **"Mail"**
3. Chọn device: **"Other (Custom name)"** → Nhập tên: `fileZen App`
4. Click **"Generate"**
5. **Copy App Password** (16 ký tự, không có khoảng trắng)
   - Ví dụ: `abcd efgh ijkl mnop` → Dùng: `abcdefghijklmnop`

⚠️ **Lưu ý:** App Password chỉ hiển thị 1 lần, hãy copy ngay!

---

## ⚙️ Bước 3: Cấu hình trong `.env`

Mở file `.env` và thêm các dòng sau:

```bash
# Gmail SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password-here
SMTP_FROM=your-email@gmail.com

# App URL (for reset password links)
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Production: NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

### Ví dụ:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=thinh1251993@gmail.com
SMTP_PASS=abcdefghijklmnop
SMTP_FROM=thinh1251993@gmail.com
```

---

## ✅ Bước 4: Test

1. **Restart dev server** (nếu đang chạy):
   ```bash
   # Dừng server (Ctrl+C)
   npm run dev
   ```

2. **Test forgot password:**
   - Vào `/forgot-password`
   - Nhập email của bạn
   - Submit và kiểm tra inbox

3. **Hoặc test trực tiếp qua API:**
   ```bash
   POST /api/test-email
   {
     "email": "your-email@gmail.com"
   }
   ```

---

## 🐛 Troubleshooting

### Lỗi: "Invalid login"
- ✅ Kiểm tra App Password đã copy đúng (không có khoảng trắng)
- ✅ Đảm bảo đã bật 2FA
- ✅ Dùng App Password, không dùng mật khẩu Gmail thường

### Lỗi: "Connection timeout"
- ✅ Kiểm tra firewall không block port 587
- ✅ Thử đổi `SMTP_PORT=465` và `SMTP_SECURE=true`

### Email không đến
- ✅ Kiểm tra **Spam folder**
- ✅ Kiểm tra server console logs
- ✅ Verify App Password còn valid

### Gmail block "Less secure app"
- ✅ Không cần bật "Less secure app" nữa
- ✅ Chỉ cần dùng App Password là đủ

---

## 📊 Giới hạn Gmail

- **Free account:** 500 emails/ngày
- **Google Workspace:** 2000 emails/ngày
- Nếu cần gửi nhiều hơn, nên dùng SendGrid, Mailgun, hoặc Resend

---

## 🔄 Chuyển sang Resend sau này

Khi có domain, có thể chuyển sang Resend:
1. Verify domain tại https://resend.com/domains
2. Thêm vào `.env`:
   ```bash
   RESEND_API_KEY=re_xxxxx
   RESEND_FROM_EMAIL=noreply@yourdomain.com
   ```
3. Xóa hoặc comment các dòng SMTP

---

## ✅ Checklist

- [ ] Đã bật 2-Factor Authentication
- [ ] Đã tạo App Password
- [ ] Đã thêm SMTP config vào `.env`
- [ ] Đã restart dev server
- [ ] Đã test gửi email thành công

---

## 📚 Resources

- Gmail App Passwords: https://support.google.com/accounts/answer/185833
- Gmail SMTP Settings: https://support.google.com/a/answer/176600
- Nodemailer Docs: https://nodemailer.com/about/

