# 🎨 Remove Background API Setup

## 📝 Cách Lấy API Key

### Bước 1: Đăng ký/Đăng nhập
1. Truy cập: https://www.remove.bg/api
2. Click **"Get API Key"** hoặc **"Sign Up"**
3. Đăng ký tài khoản (có thể dùng email hoặc Google/GitHub)

### Bước 2: Lấy API Key
1. Sau khi đăng nhập, vào **Dashboard**
2. Tìm phần **"API Key"** hoặc **"Your API Key"**
3. Copy API key (dạng: `abc123xyz456...`)

### Bước 3: Free Tier
- **50 requests/month** (miễn phí)
- **5MB max file size**
- Không cần credit card

---

## ⚙️ Cấu Hình

### Localhost (.env.local)

Thêm dòng sau vào file `.env.local`:

```env
REMOVE_BG_API_KEY=your_api_key_here
```

**Ví dụ:**
```env
REMOVE_BG_API_KEY=abc123xyz456def789ghi012jkl345mno678pqr901stu234vwx567
```

### Vercel (Production)

1. Vào **Vercel Dashboard** → **Project** → **Settings** → **Environment Variables**
2. Thêm biến:
   - **Key**: `REMOVE_BG_API_KEY`
   - **Value**: `your_api_key_here`
   - **Environment**: ✅ Production, ✅ Preview, ✅ Development
3. Click **Save**
4. **Redeploy** project

---

## 🔄 Restart Server

Sau khi thêm vào `.env.local`:

1. **Dừng server** (Ctrl+C trong terminal)
2. **Start lại**: `npm run dev`
3. **Test tool**: `/tools/image/remove-background`

---

## ✅ Kiểm Tra

1. Mở `/tools/image/remove-background`
2. Upload một image
3. Click "Remove Background"
4. Nếu thành công → Thấy kết quả (no background)
5. Nếu lỗi → Kiểm tra:
   - API key đúng chưa?
   - Server đã restart chưa?
   - API key còn quota không? (check dashboard)

---

## 🆘 Troubleshooting

### Lỗi: "Remove background service not configured"
- ✅ Kiểm tra `.env.local` có `REMOVE_BG_API_KEY` chưa
- ✅ Restart server sau khi thêm env var

### Lỗi: "API error: 403 Forbidden"
- ✅ API key sai hoặc hết hạn
- ✅ Kiểm tra lại API key trên remove.bg dashboard

### Lỗi: "API error: 402 Payment Required"
- ✅ Hết free quota (50 requests/month)
- ✅ Cần upgrade plan hoặc đợi tháng sau

---

## 🔗 Links

- **API Documentation**: https://www.remove.bg/api
- **Dashboard**: https://www.remove.bg/dashboard
- **Pricing**: https://www.remove.bg/pricing






