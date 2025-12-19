# 📧 Email Service Setup Guide

Hướng dẫn setup email service để gửi email reset password và các email khác.

## 🚀 Option 1: Resend (Recommended - Dễ nhất)

Resend là email service hiện đại, dễ setup, có free tier 100 emails/day.

### Bước 1: Đăng ký Resend
1. Vào https://resend.com
2. Đăng ký tài khoản (free)
3. Tạo API Key trong dashboard

### Bước 2: Verify Domain (QUAN TRỌNG!)

**⚠️ Lưu ý:** Resend chỉ cho phép gửi test email đến email đã verify trong tài khoản. Để gửi đến bất kỳ email nào, bạn **PHẢI** verify domain.

#### Cách 1: Verify Domain của bạn (Khuyến nghị cho Production)
1. Vào https://resend.com/domains
2. Click "Add Domain"
3. Nhập domain của bạn (ví dụ: `yourdomain.com`)
4. Thêm DNS records mà Resend yêu cầu:
   - SPF record
   - DKIM record
   - DMARC record (optional)
5. Chờ Resend verify (thường mất vài phút)
6. Sau khi verify, dùng email từ domain đó:
   ```bash
   RESEND_FROM_EMAIL=noreply@yourdomain.com
   ```

#### Cách 2: Dùng domain mặc định (Chỉ cho Development/Testing)
- Domain `resend.dev` chỉ cho phép gửi đến email đã verify trong tài khoản Resend
- Email đã verify thường là email bạn dùng để đăng ký Resend
- Nếu muốn test với email khác, phải verify domain riêng

### Bước 3: Cấu hình
Thêm vào `.env`:
```bash
RESEND_API_KEY=re_xxxxxxxxxxxxx
# Dùng domain đã verify:
RESEND_FROM_EMAIL=noreply@yourdomain.com
# HOẶC dùng domain mặc định (chỉ gửi được đến email đã verify):
# RESEND_FROM_EMAIL=onboarding@resend.dev
```

### Bước 3: Install package
```bash
npm install resend
```

✅ Xong! Email sẽ được gửi tự động.

---

## 🔧 Option 2: SMTP (Gmail, SendGrid, etc.)

Nếu bạn muốn dùng SMTP server của mình hoặc Gmail.

### Bước 1: Cấu hình
Thêm vào `.env`:
```bash
# SMTP Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com
```

### Bước 2: Install package
```bash
npm install nodemailer @types/nodemailer
```

### Gmail Setup:
1. Enable 2-factor authentication
2. Tạo App Password: https://myaccount.google.com/apppasswords
3. Dùng App Password làm `SMTP_PASS`

### SendGrid Setup:
```bash
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your-sendgrid-api-key
SMTP_FROM=noreply@yourdomain.com
```

---

## 🧪 Testing

### Development Mode
Nếu không có email service configured, email sẽ được log ra console:
```
📧 Email would be sent (no email service configured):
To: user@example.com
Subject: Reset Your Password - fileZen
...
```

### Production Mode
Email sẽ được gửi thật qua Resend hoặc SMTP.

---

## 📝 Environment Variables

Thêm vào `.env` hoặc `.env.local`:

```bash
# Option 1: Resend (Recommended)
RESEND_API_KEY=re_xxxxxxxxxxxxx
RESEND_FROM_EMAIL=noreply@yourdomain.com

# Option 2: SMTP
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=your-email@gmail.com

# App URL (for reset password links)
NEXT_PUBLIC_APP_URL=http://localhost:3000
# Production: NEXT_PUBLIC_APP_URL=https://yourdomain.com
```

---

## ✅ Priority Order

Email service sẽ được chọn theo thứ tự:
1. **Resend** (nếu có `RESEND_API_KEY`)
2. **SMTP** (nếu có `SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`)
3. **Console log** (development mode fallback)

---

## 🔒 Security Notes

- **Never commit** `.env` file to git
- Store API keys securely
- Use App Passwords for Gmail (not your regular password)
- Verify domain với Resend để tránh spam

---

## 📚 Resources

- Resend: https://resend.com/docs
- Nodemailer: https://nodemailer.com/about/
- Gmail App Passwords: https://support.google.com/accounts/answer/185833
