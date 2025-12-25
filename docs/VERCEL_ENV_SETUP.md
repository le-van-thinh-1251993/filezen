# 🔧 Setup Environment Variables Trên Vercel

## ⚠️ Vấn Đề
"Internal server error" trên Vercel do thiếu environment variables.

## 🚀 Các Bước Setup

### 1. Vào Vercel Dashboard
1. Truy cập: https://vercel.com/dashboard
2. Chọn project → **Settings** → **Environment Variables**

### 2. Thêm Environment Variables

Thêm các biến sau (tick ✅ Production, ✅ Preview, ✅ Development):

| Key | Value |
|-----|-------|
| `DATABASE_URL` | `postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require` |
| `REDIS_URL` | `rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379` |
| `S3_ENDPOINT` | `https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com` |
| `S3_REGION` | `auto` |
| `S3_BUCKET` | `filezen` |
| `S3_ACCESS_KEY_ID` | `53067eb8cc951a366962ef599c0b25bc` |
| `S3_SECRET_ACCESS_KEY` | `d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1` |
| `SESSION_SECRET` | `t65dIV7b4xWERcljMNiQefKLGHO3szny` |
| `NEXT_PUBLIC_BASE_URL` | `https://filezen-io.vercel.app` (thay bằng URL thực tế) |
| `ALLOWED_ORIGINS` | `https://filezen-io.vercel.app` (thay bằng URL thực tế) |
| `OCR_SPACE_API_KEY` | `K88154587388957` |

### 3. Redeploy
Vào **Deployments** → Click **"..."** → **"Redeploy"**

## 🆘 Troubleshooting

- **Vẫn lỗi?** Kiểm tra tất cả 10 biến đã được thêm và đã redeploy
- **Database error?** Kiểm tra `DATABASE_URL` có `-pooler` trong URL
- **Redis error?** Kiểm tra `REDIS_URL` bắt đầu bằng `rediss://` (2 chữ s)
- **Session error?** Đảm bảo `SESSION_SECRET` đã được set

## ✅ Checklist
- [ ] 10 environment variables đã được thêm
- [ ] Đã redeploy project
- [ ] Login hoạt động bình thường
- [ ] Không còn lỗi "Internal server error"
