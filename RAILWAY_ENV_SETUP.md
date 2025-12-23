# 🔧 Railway Environment Variables Setup

## 📋 Danh Sách Env Vars Cần Thêm

Thêm vào **Railway Dashboard** → **Service "filezen"** → **Variables** tab:

### 1. Database (Neon PostgreSQL - Pooler)
```bash
DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

### 2. Redis (Upstash)
```bash
REDIS_URL=rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379
```

### 3. R2 Storage (Cloudflare)
```bash
S3_ENDPOINT=https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=filezen
S3_ACCESS_KEY_ID=53067eb8cc951a366962ef599c0b25bc
S3_SECRET_ACCESS_KEY=d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1
```

### 4. Node Environment
```bash
NODE_ENV=production
```

### 5. Auth Secret (Tạo Random)
```bash
SESSION_SECRET=<tạo-random-32-char-secret>
```

Tạo random secret:
```bash
# Windows PowerShell
-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})

# Hoặc dùng online: https://randomkeygen.com/
```

### 6. Puppeteer Skip (Để Tránh Lỗi Build)
```bash
PUPPETEER_SKIP_DOWNLOAD=1
PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1
```

## 🚀 Cách Thêm Env Vars Trên Railway

1. Vào **Railway Dashboard**: https://railway.app
2. Click vào **service "filezen"**
3. Click tab **"Variables"**
4. Click **"New Variable"** hoặc **"Add Variable"**
5. Thêm từng biến một:
   - **Key**: `DATABASE_URL`
   - **Value**: `postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`
   - Click **"Add"**
6. Lặp lại cho tất cả các biến ở trên

## ✅ Checklist

- [ ] DATABASE_URL (Neon pooler)
- [ ] REDIS_URL (Upstash)
- [ ] S3_ENDPOINT
- [ ] S3_REGION
- [ ] S3_BUCKET
- [ ] S3_ACCESS_KEY_ID
- [ ] S3_SECRET_ACCESS_KEY
- [ ] NODE_ENV=production
- [ ] SESSION_SECRET (tạo random)
- [ ] PUPPETEER_SKIP_DOWNLOAD=1
- [ ] PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1

## 🔄 Sau Khi Thêm Xong

1. **Redeploy** service:
   - Click tab **"Deployments"**
   - Click **"Redeploy"** hoặc push code mới lên GitHub
2. **Check logs** để verify:
   - Click vào deployment mới
   - Xem tab **"Logs"**
   - Tìm: `✅ Connected to Redis`, `✅ Connected to database`

## ⚠️ Lưu Ý

- **PUPPETEER_SKIP_DOWNLOAD=1** và **PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1**: Bỏ qua việc download Chromium trong build → tránh lỗi apt-get install
- Worker không dùng Puppeteer, chỉ dùng `pdf-lib` và `sharp` → không cần Chromium dependencies
- `nixpacks.toml` đã được đơn giản hóa, chỉ cài `ca-certificates` (packages tối thiểu)

