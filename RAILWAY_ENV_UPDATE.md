# 🔧 Update Railway Env Vars - Fix Build Error

## ⚠️ Vấn Đề

Mặc dù đã có `PUPPETEER_SKIP_DOWNLOAD=1`, Puppeteer vẫn có thể cố install system dependencies không tồn tại trong Debian bookworm (`gconf-service`, `libappindicator1`).

## ✅ Giải Pháp

Thêm thêm env var này vào Railway:

```bash
PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1
```

Hoặc nếu vẫn lỗi, thử:

```bash
PUPPETEER_SKIP_DOWNLOAD=1
PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1
SKIP_CHROMIUM_DOWNLOAD=1
```

## 📋 Env Vars Đầy Đủ

Đảm bảo có tất cả các env vars sau trên Railway:

```bash
DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
REDIS_URL=rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379
S3_ENDPOINT=https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=filezen
S3_ACCESS_KEY_ID=53067eb8cc951a366962ef599c0b25bc
S3_SECRET_ACCESS_KEY=d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1
NODE_ENV=production
PUPPETEER_SKIP_DOWNLOAD=1
PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1
SESSION_SECRET=<tạo-random-32-char-secret>
```

## 🔄 Sau Khi Thêm

1. Railway sẽ tự động redeploy khi detect code mới từ GitHub (đã có `nixpacks.toml`)
2. Hoặc click **"Redeploy"** trong Railway dashboard
3. Check logs để verify build thành công

## 💡 Alternative: Nếu Vẫn Lỗi

Nếu vẫn lỗi, có thể cần:
- Remove `puppeteer` khỏi dependencies (nếu không dùng)
- Hoặc dùng `playwright` thay vì `puppeteer` (có thể dễ build hơn)
- Hoặc dùng headless browser service khác (như Browserless.io)

