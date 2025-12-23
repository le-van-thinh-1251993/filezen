# 🔧 Gmail SMTP Troubleshooting - Invalid Login

## ❌ Lỗi: "Invalid login: 535-5.7.8 Username and Password not accepted"

Lỗi này xảy ra khi Gmail không chấp nhận thông tin đăng nhập. Dưới đây là các bước để fix:

---

## ✅ Checklist - Kiểm tra từng bước

### 1. Kiểm tra 2-Factor Authentication (2FA)

**Phải bật 2FA trước khi tạo App Password!**

1. Vào https://myaccount.google.com/security
2. Kiểm tra **"2-Step Verification"** phải là **"On"**
3. Nếu chưa bật, bật ngay và làm theo hướng dẫn

⚠️ **Quan trọng:** Không thể tạo App Password nếu chưa bật 2FA!

---

### 2. Tạo lại App Password

Nếu App Password cũ không hoạt động, tạo mới:

1. Vào https://myaccount.google.com/apppasswords
2. Xóa App Password cũ (nếu có)
3. Tạo mới:
   - App: **"Mail"**
   - Device: **"Other (Custom name)"** → Nhập: `FileZen`
   - Click **"Generate"**
4. **Copy App Password ngay** (chỉ hiển thị 1 lần)
5. **Bỏ tất cả khoảng trắng** trong App Password
   - Ví dụ: `grmb kmfo waqi mhje` → `grmbkmfowaqimhje`

---

### 3. Kiểm tra `.env` file

Mở file `.env` và đảm bảo:

```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=thinh1251993@gmail.com    # Phải đúng email Gmail của bạn
SMTP_PASS=grmbkmfowaqimhje          # App Password (16 ký tự, không có khoảng trắng)
SMTP_FROM=thinh1251993@gmail.com    # Cùng email với SMTP_USER
```

**Kiểm tra:**
- ✅ `SMTP_USER` phải đúng email Gmail (không có khoảng trắng)
- ✅ `SMTP_PASS` phải là App Password (16 ký tự, không có khoảng trắng)
- ✅ Không có dấu ngoặc kép `"` hoặc `'` quanh giá trị
- ✅ Không có khoảng trắng thừa

---

### 4. Restart Server

Sau khi sửa `.env`, **PHẢI restart server**:

```bash
# Dừng server (Ctrl+C)
npm run dev
```

⚠️ **Lưu ý:** Thay đổi trong `.env` chỉ có hiệu lực sau khi restart!

---

### 5. Test lại

1. Test forgot password form
2. Kiểm tra server console logs
3. Nếu vẫn lỗi, xem chi tiết error message

---

## 🔍 Các lỗi thường gặp

### Lỗi 1: "Username and Password not accepted"

**Nguyên nhân:**
- App Password không đúng
- Chưa bật 2FA
- App Password đã bị revoke

**Giải pháp:**
1. Tạo lại App Password
2. Copy chính xác (không có khoảng trắng)
3. Update vào `.env`
4. Restart server

---

### Lỗi 2: "Connection timeout"

**Nguyên nhân:**
- Firewall block port 587
- Network issue

**Giải pháp:**
1. Thử đổi port:
   ```bash
   SMTP_PORT=465
   SMTP_SECURE=true
   ```
2. Kiểm tra firewall/antivirus

---

### Lỗi 3: "Less secure app access"

**Nguyên nhân:**
- Google đã tắt tính năng này

**Giải pháp:**
- ✅ **Không cần** bật "Less secure app" nữa
- ✅ Chỉ cần dùng **App Password** là đủ

---

## 📝 Quick Fix Steps

1. ✅ Bật 2FA: https://myaccount.google.com/security
2. ✅ Tạo App Password: https://myaccount.google.com/apppasswords
3. ✅ Copy App Password (bỏ khoảng trắng)
4. ✅ Update `.env` với App Password mới
5. ✅ Restart server: `npm run dev`
6. ✅ Test lại

---

## 🆘 Vẫn không được?

Nếu vẫn gặp lỗi sau khi làm tất cả các bước trên:

1. **Kiểm tra email có đúng không:**
   - Vào Gmail → Settings → See all settings
   - Kiểm tra email address chính xác

2. **Tạo App Password mới:**
   - Xóa tất cả App Passwords cũ
   - Tạo mới hoàn toàn
   - Copy ngay khi hiển thị

3. **Kiểm tra `.env` format:**
   ```bash
   # ĐÚNG:
   SMTP_PASS=abcdefghijklmnop
   
   # SAI:
   SMTP_PASS="abcdefghijklmnop"
   SMTP_PASS= abcdefghijklmnop
   SMTP_PASS=abcdefgh ijklmnop
   ```

4. **Xem server logs:**
   - Kiểm tra console output
   - Tìm dòng có "SMTP error"
   - Copy full error message

---

## 📚 Resources

- Gmail App Passwords: https://support.google.com/accounts/answer/185833
- Gmail SMTP Settings: https://support.google.com/a/answer/176600
- Setup Guide: `docs/GMAIL_SMTP_SETUP.md`

