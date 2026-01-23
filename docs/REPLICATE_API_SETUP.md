# 🚀 Replicate API Setup

## 📝 Cách Lấy API Token

### Bước 1: Đăng ký/Đăng nhập
1. Truy cập: https://replicate.com
2. Click **"Sign Up"** hoặc **"Log In"**
3. Đăng ký bằng email hoặc GitHub/Google

### Bước 2: Lấy API Token
1. Vào **Account Settings** → **API Tokens**
2. Click **"Create token"**
3. Copy token (dạng: `r8_abc123xyz...`)

### Bước 3: Free Tier
- **$5 credit/tháng** (miễn phí)
- Đủ cho ~100-200 ảnh (tùy model)
- Không cần credit card

---

## ⚙️ Cấu Hình

### Localhost (.env.local)

Thêm dòng sau vào file `.env.local`:

```env
REPLICATE_API_TOKEN=r8_your_token_here
```

### Vercel (Production)

1. Vào **Vercel Dashboard** → **Project** → **Settings** → **Environment Variables**
2. Thêm biến:
   - **Key**: `REPLICATE_API_TOKEN`
   - **Value**: `r8_your_token_here`
   - **Environment**: ✅ Production, ✅ Preview, ✅ Development
3. Click **Save**
4. **Redeploy** project

---

## 🔄 Restart Server

Sau khi thêm vào `.env.local`:

1. **Dừng server** (Ctrl+C)
2. **Start lại**: `npm run dev`
3. **Test tool**: `/tools/image/remove-background`

---

## ✅ Flow Hoạt Động

1. **User upload image** → Click "Remove Background"
2. **Try Replicate API** (nhanh, chất lượng tốt)
3. **Nếu hết quota** → Tự động chuyển sang **Client-side** (Transformers.js)
4. **User không cần làm gì** - Tự động fallback!

---

## 🆘 Troubleshooting

### Lỗi: "Replicate API not configured"
- ✅ Kiểm tra `.env.local` có `REPLICATE_API_TOKEN` chưa
- ✅ Restart server sau khi thêm env var

### Lỗi: "Quota exceeded"
- ✅ Tự động chuyển sang client-side (không cần làm gì)
- ✅ Hoặc upgrade Replicate plan

### Client-side chậm
- ✅ Lần đầu load model: 1-3 phút (download model)
- ✅ Lần sau: 10-40 giây (model đã cache)

---

## 🔗 Links

- **Replicate Dashboard**: https://replicate.com/account
- **API Tokens**: https://replicate.com/account/api-tokens
- **Pricing**: https://replicate.com/pricing






