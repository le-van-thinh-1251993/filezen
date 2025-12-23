# 📋 Tổng Hợp Environment Variables

## ✅ Đã Setup

### 1. Neon PostgreSQL
```bash
# Direct Connection (cho local)
DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

# Pooler Connection (cho Vercel/Railway)
DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

### 2. Upstash Redis
```bash
REDIS_URL=rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379
```

### 3. Cloudflare R2
```bash
S3_ENDPOINT=https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=filezen
S3_ACCESS_KEY_ID=53067eb8cc951a366962ef599c0b25bc
S3_SECRET_ACCESS_KEY=d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1
```

## ⏳ Cần Thêm

### Cloudflare R2 API Token
1. Vào **Cloudflare Dashboard** → **R2** → **Manage R2 API Tokens**
2. Click **"Create API token"**
3. **Permissions**: Object Read & Write
4. **Bucket**: Chọn bucket (hoặc tạo mới `multitool-files`)
5. Copy **Access Key ID** và **Secret Access Key**

### Auth Secret (tạo random)
```bash
# Tạo random secret (32+ ký tự)
SESSION_SECRET=<tạo-random-32-char-secret>
```

## 📝 Environment Variables Cho Vercel

Thêm vào **Vercel Dashboard** → **Project** → **Settings** → **Environment Variables**:

```bash
# Database (dùng Pooler)
DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

# Redis
REDIS_URL=rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379

# R2 Storage
S3_ENDPOINT=https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=filezen
S3_ACCESS_KEY_ID=53067eb8cc951a366962ef599c0b25bc
S3_SECRET_ACCESS_KEY=d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1

# Auth
SESSION_SECRET=<tạo-random-32-char-secret>

# App (tùy chọn)
NEXT_PUBLIC_BASE_URL=https://your-app.vercel.app
ALLOWED_ORIGINS=https://your-app.vercel.app
```

## 📝 Environment Variables Cho Railway Worker

Thêm vào **Railway Dashboard** → **Service** → **Variables**:

```bash
# Tất cả giống Vercel, thêm:
NODE_ENV=production
```

## ✅ Checklist

- [x] Neon PostgreSQL - Migration đã chạy
- [x] Upstash Redis - Connection OK
- [ ] Cloudflare R2 - Cần lấy API Token
- [ ] Railway Worker - Chưa setup
- [ ] Vercel - Chưa add env vars
- [ ] Railway - Chưa add env vars

