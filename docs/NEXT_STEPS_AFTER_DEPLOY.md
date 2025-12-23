# 🚀 Các Bước Tiếp Theo Sau Khi Deploy Railway

Sau khi Railway đã deploy thành công, làm theo checklist này để hoàn thiện setup:

---

## ✅ Checklist Hoàn Thiện Setup

### 1. 🔧 Setup Environment Variables trên Railway (BẮT BUỘC)

Vào **Railway Dashboard** → **Service** → **Variables** tab và thêm:

#### Database (Neon PostgreSQL)
```bash
DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

#### Redis (Upstash)
```bash
REDIS_URL=rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379
```

#### Cloudflare R2 Storage
```bash
S3_ENDPOINT=https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET=filezen
S3_ACCESS_KEY_ID=53067eb8cc951a366962ef599c0b25bc
S3_SECRET_ACCESS_KEY=d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1
```

#### Node Environment
```bash
NODE_ENV=production
```

#### Auth Secret (Tạo random)
```bash
SESSION_SECRET=<tạo-random-32-char-secret>
```

Tạo random secret:
- **PowerShell**: `-join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})`
- **Online**: https://randomkeygen.com/

#### Puppeteer Skip (Tránh lỗi build)
```bash
PUPPETEER_SKIP_DOWNLOAD=1
PUPPETEER_SKIP_CHROMIUM_DOWNLOAD=1
```

**Sau khi thêm xong**: Click **"Redeploy"** để áp dụng thay đổi.

---

### 2. 🗄️ Chạy Database Migrations

Sau khi thêm `DATABASE_URL`, chạy migrations:

```bash
# Local (nếu có quyền truy cập)
npx prisma migrate deploy

# Hoặc trên Railway (qua Railway CLI)
railway run npx prisma migrate deploy
```

**Hoặc** dùng Prisma Studio để verify:
```bash
npx prisma studio
```

**Kiểm tra**:
- ✅ Tables đã được tạo: `User`, `Session`, `File`, `Job`, `AuditLog`, `OAuthAccount`
- ✅ Không có lỗi migration

---

### 3. 📧 Setup Email/SMTP (Tùy chọn - Nếu cần reset password)

Nếu muốn dùng tính năng **Forgot Password**, setup Gmail SMTP:

#### Bước 1: Tạo App Password
1. Vào https://myaccount.google.com/apppasswords
2. Chọn app: **"Mail"**
3. Chọn device: **"Other (Custom name)"** → Nhập: `FileZen App`
4. Click **"Generate"** và copy App Password (16 ký tự)

#### Bước 2: Thêm vào Railway Variables
```bash
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password-here
SMTP_FROM=your-email@gmail.com
```

**Xem chi tiết**: `docs/GMAIL_SMTP_SETUP.md`

---

### 4. ✅ Kiểm Tra Ứng Dụng Hoạt Động

#### 4.1. Kiểm tra Railway Logs
Vào **Railway Dashboard** → **Service** → **Logs**:
- ✅ Tìm: `✅ Connected to Redis`
- ✅ Tìm: `✅ Connected to database`
- ✅ Không có lỗi `ECONNREFUSED` hoặc `ENOTFOUND`

#### 4.2. Test API Endpoints
Mở Railway URL (ví dụ: `https://your-app.railway.app`) và test:

**Health Check**:
```bash
curl https://your-app.railway.app/api/health
```

**Test Database Connection**:
```bash
curl https://your-app.railway.app/api/debug-user
```

#### 4.3. Test Các Tính Năng Chính
1. **Đăng ký/Đăng nhập**: `/signup` và `/login`
2. **Upload file**: Test upload một file nhỏ
3. **Tools**: Test một tool đơn giản (ví dụ: PDF merge)

---

### 5. 🔐 Setup OAuth (Tùy chọn - Nếu muốn Social Login)

Nếu muốn dùng **Google/Facebook/Microsoft Login**:

#### Google OAuth
1. Vào https://console.cloud.google.com
2. Tạo OAuth 2.0 credentials
3. Thêm vào Railway:
```bash
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret
```

**Xem chi tiết**: `docs/OAUTH_SETUP.md`

---

### 6. 📊 Setup Monitoring & Logging

#### Railway Logs
- Railway tự động log tất cả output
- Vào **Logs** tab để xem real-time logs

#### Database Monitoring
- **Neon Dashboard**: Xem database usage, connections
- **Upstash Dashboard**: Xem Redis commands, memory usage

#### Application Monitoring
- Setup error tracking (Sentry, LogRocket) - tùy chọn
- Monitor queue length: `/admin/queue-monitoring`

---

### 7. 🚀 Tối Ưu Hóa Performance

#### 7.1. Enable Caching
- Redis đã được setup → caching tự động hoạt động
- Kiểm tra cache hit rate trong logs

#### 7.2. Optimize Database Queries
- Sử dụng Prisma indexes cho các queries thường dùng
- Monitor slow queries trong Neon dashboard

#### 7.3. File Storage
- Verify R2 bucket có CORS settings đúng
- Setup CDN nếu cần (Cloudflare CDN tự động với R2)

---

### 8. 🔒 Security Checklist

- [ ] `SESSION_SECRET` đã được set (random, 32+ ký tự)
- [ ] Database connection dùng SSL (`sslmode=require`)
- [ ] Redis connection dùng TLS (`rediss://`)
- [ ] CORS settings đúng (nếu có frontend riêng)
- [ ] Rate limiting đã enable (Redis-based)
- [ ] File upload validation (MIME type, size limits)

---

### 9. 📝 Documentation & Testing

#### Test Checklist
- [ ] User registration/login
- [ ] File upload/download
- [ ] PDF tools (merge, split, compress)
- [ ] Image tools (resize, convert, compress)
- [ ] Excel/Word conversion
- [ ] Text tools (base64, JSON beautify)
- [ ] Admin dashboard (nếu có quyền admin)

#### Documentation
- [ ] Update README với production URL
- [ ] Document environment variables
- [ ] Setup guide cho team members

---

### 10. 🎯 Next Steps (Tùy chọn)

#### A. Custom Domain
1. Vào Railway → **Settings** → **Domains**
2. Add custom domain
3. Update DNS records
4. Update `NEXT_PUBLIC_BASE_URL` trong env vars

#### B. SSL Certificate
- Railway tự động cung cấp SSL cho custom domains

#### C. CI/CD
- Railway tự động deploy khi push code lên GitHub
- Có thể setup GitHub Actions cho testing trước khi deploy

#### D. Backup Strategy
- **Database**: Neon tự động backup (check Neon dashboard)
- **Files**: R2 có versioning (enable trong Cloudflare dashboard)
- **Redis**: Upstash có backup (check Upstash dashboard)

---

## 🆘 Troubleshooting

### Lỗi "Cannot connect to database"
- ✅ Kiểm tra `DATABASE_URL` đúng format
- ✅ Dùng **pooler connection** (có `-pooler` trong URL)
- ✅ Kiểm tra Neon dashboard → Connections

### Lỗi "Cannot connect to Redis"
- ✅ Kiểm tra `REDIS_URL` đúng format (bắt đầu bằng `rediss://`)
- ✅ Kiểm tra Upstash dashboard → Status

### Lỗi "S3 upload failed"
- ✅ Kiểm tra R2 credentials đúng
- ✅ Kiểm tra bucket name đúng
- ✅ Kiểm tra R2 bucket có public access (nếu cần)

### Build fails với Puppeteer
- ✅ Đã thêm `PUPPETEER_SKIP_DOWNLOAD=1` chưa?
- ✅ Kiểm tra `nixpacks.toml` có đúng config không

---

## 📚 Tài Liệu Tham Khảo

- **Railway Setup**: `RAILWAY_ENV_SETUP.md`
- **Environment Variables**: `ENV_VARS_SUMMARY.md`
- **Gmail SMTP**: `docs/GMAIL_SMTP_SETUP.md`
- **OAuth Setup**: `docs/OAUTH_SETUP.md`
- **Free Deployment**: `docs/FREE_DEPLOYMENT_GUIDE.md`

---

## ✅ Hoàn Thành

Sau khi hoàn thành tất cả các bước trên:
1. ✅ Ứng dụng đã online và hoạt động
2. ✅ Database migrations đã chạy
3. ✅ Environment variables đã được setup
4. ✅ Các tính năng chính đã được test
5. ✅ Security đã được kiểm tra

**Chúc mừng! 🎉 Ứng dụng của bạn đã sẵn sàng để sử dụng!**

