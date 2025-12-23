# 🆓 Hướng Dẫn Deploy Backend/Data Miễn Phí

Hướng dẫn deploy backend và data services hoàn toàn miễn phí cho dự án Multi-Tool Online.

---

## ⚡ Quick Start (5 Phút)

**Nếu bạn muốn setup nhanh, làm theo thứ tự này:**

1. **PostgreSQL** → [Neon.tech](https://neon.tech) (5 phút)
   - Sign up → Create project → Copy `DATABASE_URL`
   - Run: `npx prisma migrate deploy`

2. **Redis** → [Upstash.com](https://upstash.com) (3 phút)
   - Sign up → Create database → Copy `REDIS_URL`

3. **File Storage** → [Cloudflare R2](https://dash.cloudflare.com) (5 phút)
   - Sign up → R2 → Create bucket → Create API token
   - Copy `S3_ACCESS_KEY_ID` và `S3_SECRET_ACCESS_KEY`

4. **Worker** → [Railway.app](https://railway.app) (5 phút)
   - Sign up → New project → Deploy from GitHub
   - Add environment variables → Deploy

5. **Vercel** → Add tất cả env vars → Redeploy

**Tổng thời gian: ~20 phút** ⏱️

---

## 📋 Tổng Quan

Dự án của bạn cần:
1. ✅ **PostgreSQL Database** - Lưu users, sessions, files, jobs
2. ✅ **Redis** - Job queue và rate limiting
3. ✅ **File Storage (S3-compatible)** - Lưu files upload và results
4. ✅ **Worker Process** - Xử lý jobs từ queue

**Frontend đã deploy trên Vercel** → Backend API routes cũng chạy trên Vercel (Next.js API routes)

---

## 🎯 Giải Pháp Miễn Phí Đề Xuất

### Option 1: Tối Ưu Nhất (Khuyến Nghị) ⭐

| Service | Provider | Free Tier | Link |
|---------|----------|-----------|------|
| **PostgreSQL** | [Neon](https://neon.tech) | 0.5GB storage, unlimited projects | https://neon.tech |
| **Redis** | [Upstash](https://upstash.com) | 10K commands/day, 256MB storage | https://upstash.com |
| **File Storage** | [Cloudflare R2](https://developers.cloudflare.com/r2) | 10GB storage, 1M Class A ops/month | https://developers.cloudflare.com/r2 |
| **Worker** | [Railway](https://railway.app) | $5 credit/month (đủ cho worker nhỏ) | https://railway.app |

**Tổng chi phí: $0/tháng** (nếu dùng ít)

---

### Option 2: Tất Cả Trên Railway

| Service | Provider | Free Tier |
|---------|----------|-----------|
| **PostgreSQL** | Railway | $5 credit/month |
| **Redis** | Railway | $5 credit/month |
| **File Storage** | Railway (S3-compatible) | $5 credit/month |
| **Worker** | Railway | $5 credit/month |

**Tổng: $5 credit/tháng** (Railway cho $5 free credit mỗi tháng)

---

### Option 3: Mix & Match

| Service | Provider | Free Tier |
|---------|----------|-----------|
| **PostgreSQL** | [Supabase](https://supabase.com) | 500MB database, 2GB bandwidth |
| **Redis** | [Upstash](https://upstash.com) | 10K commands/day |
| **File Storage** | [Backblaze B2](https://www.backblaze.com/b2) | 10GB storage free |
| **Worker** | [Render](https://render.com) | Free tier (có giới hạn) |

---

## 🚀 Hướng Dẫn Setup Chi Tiết

### 1. PostgreSQL Database - Neon (Khuyến Nghị)

#### Bước 1: Tạo Account
1. Truy cập https://neon.tech
2. Sign up với GitHub/Google
3. Click **"Create Project"**

#### Bước 2: Tạo Database
1. Chọn **PostgreSQL version**: 15 hoặc 16
2. Chọn **Region**: gần nhất (Singapore cho VN)
3. Click **"Create Project"**

#### Bước 3: Lấy Connection String
1. Vào **Dashboard** → **Connection Details**
2. Copy **Connection string** (dạng: `postgresql://user:pass@host/dbname`)
3. Lưu vào biến môi trường `DATABASE_URL` trên Vercel

#### Bước 4: Run Migrations
```bash
# Set DATABASE_URL trong terminal
export DATABASE_URL="postgresql://user:pass@host/dbname"

# Run migrations
cd multi-tool-online
npx prisma migrate deploy
npx prisma generate
```

**Free Tier:**
- ✅ 0.5GB storage
- ✅ Unlimited projects
- ✅ Auto-scaling
- ✅ Branching (dev/staging/prod)

---

### 2. Redis - Upstash (Khuyến Nghị)

#### Bước 1: Tạo Account
1. Truy cập https://upstash.com
2. Sign up với GitHub/Google
3. Click **"Create Database"**

#### Bước 2: Tạo Redis Database
1. Chọn **Type**: Regional (hoặc Global)
2. Chọn **Region**: gần nhất
3. Chọn **Tier**: Free
4. Click **"Create"**

#### Bước 3: Lấy Connection String
1. Vào **Database** → Click vào database vừa tạo
2. Scroll xuống phần **"REST API"** hoặc **"Redis URL"**
3. **Nếu có Redis URL** (dạng: `redis://default:pass@host:port`):
   - Copy và dùng trực tiếp
4. **Nếu chỉ có REST API**:
   - Copy `UPSTASH_REDIS_REST_URL` và `UPSTASH_REDIS_REST_TOKEN`
   - Cần update code để dùng REST API (xem phần Troubleshooting)

#### Bước 4: Cấu Hình
Thêm vào Vercel Environment Variables:
```env
# Nếu Upstash có Redis URL (khuyến nghị)
REDIS_URL=redis://default:password@host:port

# Hoặc nếu chỉ có REST API (cần update code)
UPSTASH_REDIS_REST_URL=https://...
UPSTASH_REDIS_REST_TOKEN=...
```

**Lưu ý:** 
- Upstash thường cung cấp cả Redis URL và REST API
- Code hiện tại dùng `REDIS_URL` với Redis protocol → hoạt động tốt với Upstash
- Nếu chỉ có REST API, cần update `src/lib/queue.ts` (xem Troubleshooting)

**Free Tier:**
- ✅ 10,000 commands/day
- ✅ 256MB storage
- ✅ Global replication

---

### 3. File Storage - Cloudflare R2 (Khuyến Nghị)

#### Bước 1: Tạo Account
1. Truy cập https://dash.cloudflare.com
2. Sign up/Login
3. Vào **R2** → **Create bucket**

#### Bước 2: Tạo Bucket
1. Click **"Create bucket"**
2. Đặt tên: `multi-tool-files` (hoặc tên khác)
3. Chọn **Location**: gần nhất
4. Click **"Create bucket"**

#### Bước 3: Tạo API Token
1. Vào **Manage R2 API Tokens**
2. Click **"Create API token"**
3. Chọn permissions: **Object Read & Write**
4. Chọn bucket: bucket vừa tạo
5. Click **"Create API Token"**
6. **Lưu ngay** `Access Key ID` và `Secret Access Key` (chỉ hiện 1 lần)

#### Bước 4: Cấu Hình
Thêm vào Vercel Environment Variables:
```env
S3_ENDPOINT=https://<account-id>.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=multi-tool-files
S3_ACCESS_KEY_ID=your_access_key_id
S3_SECRET_ACCESS_KEY=your_secret_access_key
USE_PATH_STYLE=false
```

**Free Tier:**
- ✅ 10GB storage
- ✅ 1M Class A operations/month (PUT, POST, DELETE)
- ✅ Unlimited Class B operations (GET, LIST)
- ✅ No egress fees (không tính phí download)

---

### 4. Worker Process - Railway (Khuyến Nghị)

#### Bước 1: Tạo Account
1. Truy cập https://railway.app
2. Sign up với GitHub
3. Railway cho **$5 free credit/tháng**

#### Bước 2: Deploy Worker
1. Click **"New Project"**
2. Chọn **"Deploy from GitHub repo"**
3. Chọn repo của bạn
4. Railway sẽ auto-detect, nhưng cần config:

#### Bước 3: Cấu Hình Worker
Tạo file `railway.json` hoặc config trong Railway dashboard:

**Settings:**
- **Root Directory**: `/multi-tool-online`
- **Build Command**: `npm install && npx prisma generate`
- **Start Command**: `node worker/index.js`

**Environment Variables** (thêm tất cả):
```env
NODE_ENV=production
DATABASE_URL=postgresql://... (từ Neon)
REDIS_URL=redis://... (từ Upstash)
S3_ENDPOINT=https://...r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=multi-tool-files
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
SESSION_SECRET=your-secret-key
```

#### Bước 4: Deploy
1. Railway sẽ tự động deploy khi push code
2. Check logs để đảm bảo worker chạy OK

**Free Tier:**
- ✅ $5 credit/tháng
- ✅ Đủ cho worker nhỏ (chạy 24/7)
- ✅ Auto-deploy từ GitHub

---

## 🔄 Alternative: Worker trên Render (Free Tier)

Nếu Railway hết credit, có thể dùng Render:

1. Truy cập https://render.com
2. **New** → **Background Worker**
3. Connect GitHub repo
4. **Settings:**
   - **Build Command**: `npm install && npx prisma generate`
   - **Start Command**: `node worker/index.js`
5. Add environment variables (giống Railway)

**Lưu ý:** Render free tier có giới hạn:
- ⚠️ Worker sẽ sleep sau 15 phút không hoạt động
- ⚠️ Cần wake up lại khi có job mới (có thể dùng cron job)

---

## 📝 Cấu Hình Vercel

Sau khi setup các services, thêm tất cả environment variables vào Vercel:

1. Vào **Vercel Dashboard** → **Project** → **Settings** → **Environment Variables**
2. Thêm các biến sau:

```env
# Database
DATABASE_URL=postgresql://... (từ Neon)

# Redis
REDIS_URL=redis://... (từ Upstash)

# S3/R2 Storage
S3_ENDPOINT=https://...r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=multi-tool-files
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...

# Auth
SESSION_SECRET=your-random-32-char-secret

# App
NEXT_PUBLIC_BASE_URL=https://your-app.vercel.app
ALLOWED_ORIGINS=https://your-app.vercel.app

# Optional
SHADOW_DATABASE_URL=postgresql://... (nếu cần cho Prisma migrations)
```

3. Click **"Save"** và **Redeploy** project

---

## 🧪 Test Sau Khi Deploy

### 1. Test Database Connection
```bash
# Trên Vercel, check logs khi app start
# Hoặc test local với DATABASE_URL từ Neon
npx prisma studio
```

### 2. Test Redis Connection
```bash
# Check trong code hoặc logs
# Worker sẽ log nếu Redis connect thành công
```

### 3. Test File Upload
1. Vào app trên Vercel
2. Upload một file nhỏ
3. Check Cloudflare R2 bucket → file phải xuất hiện

### 4. Test Worker
1. Tạo một job (ví dụ: compress PDF)
2. Check Railway/Render logs → worker phải process job
3. Check job status trong app → phải chuyển sang "success"

---

## 💰 So Sánh Chi Phí

### Option 1 (Khuyến Nghị)
- Neon PostgreSQL: **$0** (0.5GB free)
- Upstash Redis: **$0** (10K commands/day)
- Cloudflare R2: **$0** (10GB free)
- Railway Worker: **$0** (nếu dùng < $5 credit/tháng)
- **Tổng: $0/tháng** ✅

### Option 2 (Tất cả Railway)
- Railway PostgreSQL: **$0** (trong $5 credit)
- Railway Redis: **$0** (trong $5 credit)
- Railway Storage: **$0** (trong $5 credit)
- Railway Worker: **$0** (trong $5 credit)
- **Tổng: $0/tháng** (nếu dùng < $5 credit) ✅

### Khi Nào Cần Upgrade?
- **PostgreSQL**: Khi database > 0.5GB → Neon Pro ($19/tháng)
- **Redis**: Khi > 10K commands/day → Upstash Pay-as-you-go
- **R2**: Khi > 10GB storage → $0.015/GB/tháng
- **Worker**: Khi > $5 credit → Railway Pro ($20/tháng)

---

## 🚨 Lưu Ý Quan Trọng

### 1. Worker Sleep Issue (Render Free)
Nếu dùng Render free tier, worker sẽ sleep sau 15 phút không hoạt động. Giải pháp:
- Dùng Railway ($5 credit) → không sleep
- Hoặc setup cron job để wake worker mỗi 5 phút

### 2. Redis Connection (Upstash)
Upstash thường cung cấp cả Redis URL và REST API:
- ✅ **Nên dùng Redis URL** (dạng `redis://...`) → code hiện tại đã tương thích
- ⚠️ Nếu chỉ có REST API, có 2 options:
  1. **Dùng Railway Redis** (trong $5 credit) → đơn giản hơn
  2. **Update code** để dùng Upstash REST API (phức tạp hơn)

**Cách check:** Vào Upstash dashboard → nếu thấy "Redis URL" thì dùng được ngay!

### 3. Database Migrations
Sau khi setup Neon:
```bash
# Local
export DATABASE_URL="postgresql://..."
npx prisma migrate deploy

# Hoặc trên Vercel, dùng Vercel CLI
vercel env pull
npx prisma migrate deploy
```

### 4. Environment Variables
- **Không commit** `.env` vào Git
- **Luôn set** trên Vercel và Railway/Render
- **Test local** với `.env.local`

---

## 📚 Tài Liệu Tham Khảo

- [Neon Documentation](https://neon.tech/docs)
- [Upstash Redis Docs](https://docs.upstash.com/redis)
- [Cloudflare R2 Docs](https://developers.cloudflare.com/r2)
- [Railway Docs](https://docs.railway.app)
- [Render Docs](https://render.com/docs)

---

## ✅ Checklist Deploy

- [ ] Tạo Neon PostgreSQL database
- [ ] Run Prisma migrations
- [ ] Tạo Upstash Redis database
- [ ] Tạo Cloudflare R2 bucket và API token
- [ ] Deploy worker lên Railway/Render
- [ ] Thêm tất cả environment variables vào Vercel
- [ ] Test database connection
- [ ] Test Redis connection
- [ ] Test file upload
- [ ] Test worker processing jobs
- [ ] Monitor logs và errors

---

## 🆘 Troubleshooting

### Worker không process jobs
- ✅ Check Redis connection trong worker logs
- ✅ Check queue có jobs không: `redis-cli LLEN jobs:high`
- ✅ Check worker đang chạy: Railway/Render dashboard
- ✅ Check `REDIS_URL` format đúng trong Railway/Render env vars

### File upload lỗi
- ✅ Check S3 credentials trong Vercel env vars
- ✅ Check R2 bucket permissions
- ✅ Check CORS settings trên R2
- ✅ Check `S3_ENDPOINT` format: `https://<account-id>.r2.cloudflarestorage.com`

### Database connection lỗi
- ✅ Check DATABASE_URL format đúng
- ✅ Check Neon database đang active
- ✅ Check IP whitelist (nếu có)
- ✅ Run migrations: `npx prisma migrate deploy`

### Redis chỉ có REST API (Upstash)
Nếu Upstash chỉ cung cấp REST API, có 2 cách:

**Option 1: Dùng Railway Redis (Khuyến nghị)**
- Tạo Redis service trên Railway
- Lấy Redis URL (dạng `redis://...`)
- Update `REDIS_URL` trong Vercel và Railway

**Option 2: Update code dùng REST API**
Cần update `src/lib/queue.ts` để dùng Upstash REST API thay vì Redis protocol (phức tạp hơn, không khuyến nghị)

---

**Chúc bạn deploy thành công! 🚀**


