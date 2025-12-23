# 🆓 Hướng Dẫn Chi Tiết: Hosting Miễn Phí 100% - Testing

## 📊 Tổng Quan

Phương án **100% FREE** cho testing với ít file, đã deploy trên Vercel.

**Stack:**
- ✅ **Vercel Free** - Next.js app (đã có)
- ✅ **Neon PostgreSQL Free** - 0.5GB storage
- ✅ **Upstash Redis Free** - 10K commands/day
- ✅ **Cloudflare R2 Free** - 10GB storage, 1M ops/month
- ✅ **Railway Free** - $5 credit/tháng cho worker

**💰 Tổng chi phí: $0/tháng**

---

## 🎯 Bước 1: Setup Neon PostgreSQL (Chi Tiết)

### **1.1. Tạo Account Neon**

1. **Truy cập**: https://neon.tech
2. **Click "Sign Up"** (góc trên bên phải)
3. **Chọn phương thức đăng nhập**:
   - Khuyến nghị: **"Continue with GitHub"** (dễ nhất)
   - Hoặc: Email + Password
4. **Authorize GitHub** (nếu dùng GitHub):
   - Click "Authorize neon" trong popup
   - Cho phép Neon truy cập GitHub account

### **1.2. Tạo Project**

Sau khi đăng nhập, bạn sẽ thấy dashboard:

1. **Click nút "Create Project"** (màu xanh, góc trên bên phải)
2. **Điền thông tin**:
   - **Project Name**: `multitool-test` (hoặc tên khác)
   - **Region**: 
     - Chọn **"Singapore"** (gần VN nhất, latency thấp)
     - Hoặc **"Australia (Sydney)"** (backup option)
   - **PostgreSQL Version**: Giữ mặc định (15 hoặc 16)
   - **Database Name**: Giữ mặc định (`neondb`)
3. **Click "Create Project"**

### **1.3. Lấy Connection String**

Sau khi tạo project, bạn sẽ thấy màn hình **"Connection Details"**:

1. **Tìm phần "Connection string"** (có thể là tab "Connection Details")
2. **Chọn format**: `postgresql://...` (không phải `postgres://`)
3. **Copy toàn bộ connection string**, ví dụ:
   ```
   postgresql://user:password@ep-xxx-xxx.region.aws.neon.tech/neondb?sslmode=require
   ```
4. **Lưu vào file tạm** (sẽ dùng sau)

**⚠️ Lưu ý quan trọng:**
- Connection string chứa password → **KHÔNG commit vào Git**
- Password chỉ hiện 1 lần → copy ngay
- Nếu quên, có thể reset password trong Settings

### **1.4. Test Connection (Tùy chọn)**

Để test connection string có hoạt động không:

```bash
# Cài đặt PostgreSQL client (nếu chưa có)
# Windows: Download từ https://www.postgresql.org/download/windows/
# Mac: brew install postgresql
# Linux: sudo apt-get install postgresql-client

# Test connection
psql "postgresql://user:password@host/db?sslmode=require"
```

Nếu kết nối thành công, bạn sẽ thấy prompt `neondb=>`. Gõ `\q` để thoát.

### **1.5. Run Database Migration**

Bây giờ cần tạo tables trong database:

1. **Mở terminal** trong project folder
2. **Set environment variable tạm thời**:
   ```bash
   # Windows PowerShell
   $env:DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
   
   # Windows CMD
   set DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
   
   # Mac/Linux
   export DATABASE_URL="postgresql://user:pass@host/db?sslmode=require"
   ```
   (Thay `postgresql://...` bằng connection string thực tế)

3. **Run migration**:
   ```bash
   npx prisma migrate deploy
   ```

4. **Verify migration thành công**:
   - Nếu thành công, bạn sẽ thấy:
     ```
     ✅ Applied migration: 20251210025716_init_auth
     ```
   - Nếu lỗi, xem phần Troubleshooting bên dưới

5. **Generate Prisma Client** (nếu cần):
   ```bash
   npx prisma generate
   ```

### **1.6. Verify Database Setup**

Kiểm tra tables đã được tạo:

```bash
# Mở Prisma Studio (GUI để xem database)
npx prisma studio
```

Prisma Studio sẽ mở tại `http://localhost:5555`. Bạn sẽ thấy các tables:
- `users`
- `sessions`
- `files`
- `jobs`
- `audit_logs`
- `oauth_accounts`

**✅ Hoàn thành Bước 1!** Lưu `DATABASE_URL` để dùng ở bước sau.

---

## 🎯 Bước 2: Setup Upstash Redis (Chi Tiết)

### **2.1. Tạo Account Upstash**

1. **Truy cập**: https://upstash.com
2. **Click "Sign Up"** (góc trên bên phải)
3. **Chọn phương thức**:
   - Khuyến nghị: **"Continue with GitHub"**
   - Hoặc: Email + Password
4. **Verify email** (nếu dùng email)

### **2.2. Tạo Redis Database**

Sau khi đăng nhập:

1. **Click "Create Database"** (nút lớn màu xanh)
2. **Điền thông tin**:
   - **Name**: `multitool-redis` (hoặc tên khác)
   - **Type**: 
     - Chọn **"Regional"** (đủ cho testing, free)
     - Hoặc **"Global"** (nếu cần multi-region, có phí)
   - **Region**: 
     - Chọn **"ap-southeast-1"** (Singapore) - gần VN nhất
     - Hoặc **"ap-southeast-2"** (Sydney)
   - **Tier**: Chọn **"Free"**
   - **Primary Region**: Giữ mặc định (region vừa chọn)
3. **Click "Create"**

### **2.3. Lấy Connection String**

Sau khi tạo database, bạn sẽ thấy màn hình **"Database Details"**:

1. **Tìm phần "REST API"** hoặc **"Redis URL"**
2. **Upstash cung cấp 2 cách kết nối**:

   **Option A: Redis URL (Khuyến nghị - dùng cho code hiện tại)**
   - Tìm phần **"Redis URL"** hoặc **"Endpoint"**
   - Format: `redis://default:password@host:port`
   - Ví dụ: `redis://default:AbCdEf123456@ep-xxx-xxx.upstash.io:6379`
   - **Copy toàn bộ URL này**

   **Option B: REST API (Nếu không có Redis URL)**
   - Tìm phần **"REST API"**
   - Copy `UPSTASH_REDIS_REST_URL`: `https://ep-xxx-xxx.upstash.io`
   - Copy `UPSTASH_REDIS_REST_TOKEN`: `AbCdEf123456...`
   - ⚠️ **Lưu ý**: Nếu dùng REST API, cần update code (xem Troubleshooting)

3. **Lưu connection string** vào file tạm

### **2.4. Test Connection (Tùy chọn)**

Test Redis connection:

```bash
# Cài đặt redis-cli (nếu chưa có)
# Windows: Download từ https://github.com/microsoftarchive/redis/releases
# Mac: brew install redis
# Linux: sudo apt-get install redis-tools

# Test connection
redis-cli -u "redis://default:password@host:port"

# Nếu kết nối thành công, thử lệnh:
PING
# Sẽ trả về: PONG
```

### **2.5. Verify Redis Setup**

Kiểm tra Redis hoạt động:

1. **Vào Upstash Dashboard** → Click vào database vừa tạo
2. **Click tab "Console"** (hoặc "Redis CLI")
3. **Thử lệnh**:
   ```
   PING
   SET test "hello"
   GET test
   ```
4. **Nếu thấy kết quả** → Redis hoạt động OK ✅

**✅ Hoàn thành Bước 2!** Lưu `REDIS_URL` để dùng ở bước sau.

---

## 🎯 Bước 3: Setup Cloudflare R2 (Chi Tiết)

### **3.1. Tạo Account Cloudflare**

1. **Truy cập**: https://dash.cloudflare.com
2. **Click "Sign Up"** (nếu chưa có account)
3. **Điền thông tin**:
   - Email
   - Password
   - Verify email
4. **Hoặc đăng nhập** nếu đã có account

### **3.2. Enable R2 (Lần đầu)**

Nếu chưa dùng R2 trước đây:

1. **Vào sidebar bên trái** → Tìm **"R2"** (có thể ở dưới cùng)
2. **Click "R2"**
3. **Nếu thấy "Get started"** → Click để enable R2
4. **Chọn plan**: Chọn **"Free"** (10GB storage)
5. **Confirm** → R2 sẽ được enable

### **3.3. Tạo R2 Bucket**

1. **Trong R2 dashboard**, click **"Create bucket"** (nút màu xanh)
2. **Điền thông tin**:
   - **Bucket name**: `multitool-files` (hoặc tên khác)
     - ⚠️ Tên bucket phải unique globally (không trùng với bucket khác)
     - Chỉ dùng chữ thường, số, dấu gạch ngang `-`
   - **Location**: 
     - Chọn **"Auto"** (Cloudflare tự chọn region tối ưu)
     - Hoặc chọn region cụ thể (ví dụ: "Asia Pacific")
3. **Click "Create bucket"**

### **3.4. Lấy Account ID**

Cần Account ID để tạo endpoint URL:

1. **Vào R2 dashboard** → Click vào bucket vừa tạo
2. **Tìm "Account ID"** ở đâu đó trên trang (có thể ở Settings hoặc Overview)
3. **Hoặc**: Vào **"Manage Account"** → **"R2"** → Tìm Account ID
4. **Copy Account ID** (dạng: `a1b2c3d4e5f6g7h8i9j0`)

### **3.5. Tạo API Token**

1. **Trong R2 dashboard**, tìm **"Manage R2 API Tokens"** (có thể ở sidebar hoặc Settings)
2. **Click "Create API token"**
3. **Điền thông tin**:
   - **Token name**: `multitool-r2-token` (hoặc tên khác)
   - **Permissions**: 
     - Chọn **"Object Read & Write"** (đủ cho upload/download)
     - Hoặc **"Admin Read & Write"** (nếu cần quản lý bucket)
   - **TTL**: Để trống (không expire) hoặc set thời gian
   - **Buckets**: 
     - Chọn **"Allow access to specific buckets"**
     - Chọn bucket `multitool-files` vừa tạo
4. **Click "Create API Token"**
5. **⚠️ QUAN TRỌNG**: Copy ngay 2 giá trị (chỉ hiện 1 lần):
   - **Access Key ID**: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`
   - **Secret Access Key**: `AbCdEf123456...` (rất dài)
6. **Lưu vào file tạm** (sẽ dùng sau)

### **3.6. Tạo Endpoint URL**

Endpoint URL có format:
```
https://<account-id>.r2.cloudflarestorage.com
```

Ví dụ:
```
https://a1b2c3d4e5f6g7h8i9j0.r2.cloudflarestorage.com
```

**Lưu endpoint này** để dùng làm `S3_ENDPOINT`.

### **3.7. Enable Public Access (Tùy chọn)**

Nếu muốn truy cập file trực tiếp qua URL (không cần presigned URL):

1. **Vào bucket** → **Settings**
2. **Tìm "Public Access"** hoặc "Custom Domain"
3. **Enable Public Access**:
   - Click **"Allow Access"** hoặc toggle switch
   - Có thể cần setup Custom Domain (tùy chọn)
4. **Lưu Public URL** (nếu có):
   - Format: `https://<bucket-name>.r2.dev`
   - Ví dụ: `https://multitool-files.r2.dev`

**⚠️ Lưu ý**: Public access có thể tốn phí nếu traffic lớn. Với testing, có thể bật.

### **3.8. Test R2 Setup**

Test upload file:

1. **Vào bucket** → Click **"Upload"**
2. **Upload một file test** (ví dụ: `test.txt`)
3. **Verify file xuất hiện** trong bucket
4. **Click vào file** → Xem URL và metadata

**✅ Hoàn thành Bước 3!** Lưu các giá trị:
- `S3_BUCKET`: `multitool-files`
- `S3_ENDPOINT`: `https://<account-id>.r2.cloudflarestorage.com`
- `S3_ACCESS_KEY_ID`: (từ API token)
- `S3_SECRET_ACCESS_KEY`: (từ API token)
- `S3_REGION`: `auto`

---

## 🎯 Bước 4: Setup Railway Worker (Chi Tiết)

### **4.1. Tạo Account Railway**

1. **Truy cập**: https://railway.app
2. **Click "Start a New Project"** hoặc **"Login"**
3. **Chọn phương thức**:
   - Khuyến nghị: **"Continue with GitHub"**
   - Hoặc: Email + Password
4. **Authorize Railway** (nếu dùng GitHub)

### **4.2. Tạo Project**

1. **Click "New Project"** (nút lớn màu xanh)
2. **Chọn "Deploy from GitHub repo"**
3. **Authorize Railway** (nếu chưa):
   - Click "Authorize Railway" trong popup
   - Chọn repo cần deploy
   - Click "Install & Authorize"
4. **Chọn repository**:
   - Tìm và chọn repo của bạn (ví dụ: `your-username/multitool`)
   - Click vào repo
5. **Railway sẽ tự động detect** và tạo service

### **4.3. Configure Worker Service**

Sau khi Railway detect repo, bạn sẽ thấy service được tạo:

1. **Click vào service** vừa tạo (hoặc tạo service mới nếu cần)
2. **Vào tab "Settings"** (biểu tượng bánh răng)
3. **Cấu hình**:

   **Service Name**:
   - Đổi tên thành: `multitool-worker` (dễ nhận biết)

   **Root Directory**:
   - Nếu worker ở root: để trống hoặc `/`
   - Nếu worker ở subfolder: `/worker` (tùy cấu trúc project)

   **Build Command**:
   ```
   npm install && npx prisma generate
   ```
   (Railway sẽ tự chạy build command trước khi start)

   **Start Command**:
   ```
   node worker/index.js
   ```
   (Hoặc `node worker/index.ts` nếu dùng TypeScript, nhưng cần build trước)

   **Healthcheck Path** (tùy chọn):
   - Để trống (worker không có HTTP endpoint)

4. **Click "Save"**

### **4.4. Add Environment Variables**

1. **Vào tab "Variables"** (trong Settings hoặc service overview)
2. **Click "New Variable"** hoặc **"Add Variable"**
3. **Thêm từng biến một**:

   ```bash
   # Node Environment
   NODE_ENV=production
   
   # Database (từ Neon - Bước 1)
   DATABASE_URL=postgresql://user:pass@host/db?sslmode=require
   
   # Redis (từ Upstash - Bước 2)
   REDIS_URL=redis://default:password@host:port
   
   # S3/R2 Storage (từ Cloudflare - Bước 3)
   S3_ENDPOINT=https://account-id.r2.cloudflarestorage.com
   S3_REGION=auto
   S3_BUCKET=multitool-files
   S3_ACCESS_KEY_ID=your-access-key-id
   S3_SECRET_ACCESS_KEY=your-secret-access-key
   
   # Auth (tạo random secret)
   SESSION_SECRET=your-random-32-char-secret-here
   ```
   (Tạo `SESSION_SECRET` random: `openssl rand -base64 32`)

4. **Click "Add"** sau mỗi biến
5. **Verify** tất cả biến đã được thêm

### **4.5. Deploy Worker**

1. **Vào tab "Deployments"** hoặc **"Overview"**
2. **Railway sẽ tự động deploy** sau khi thêm env vars
3. **Hoặc click "Redeploy"** nếu cần
4. **Xem logs**:
   - Click vào deployment mới nhất
   - Xem tab "Logs"
   - Tìm dòng: `Worker started, polling for jobs...`
   - Nếu thấy lỗi, xem phần Troubleshooting

### **4.6. Verify Worker Running**

1. **Vào tab "Logs"** của service
2. **Tìm các log**:
   ```
   ✅ Connected to Redis
   ✅ Connected to database
   ✅ Worker started, polling for jobs...
   ```
3. **Nếu thấy lỗi**, xem Troubleshooting

### **4.7. Monitor Usage**

Railway free tier có $5 credit/tháng:

1. **Vào "Project Settings"** → **"Usage"**
2. **Check usage**:
   - CPU usage
   - Memory usage
   - Network usage
3. **Set budget alert** (tùy chọn):
   - Vào "Project Settings" → "Budget"
   - Set alert khi gần hết credit

**✅ Hoàn thành Bước 4!** Worker đã chạy và sẵn sàng process jobs.

---

## 🎯 Bước 5: Cấu Hình Vercel (Chi Tiết)

### **5.1. Vào Vercel Dashboard**

1. **Truy cập**: https://vercel.com/dashboard
2. **Login** (nếu chưa)
3. **Chọn project** của bạn (project đã deploy)

### **5.2. Add Environment Variables**

1. **Vào "Settings"** (tab trên cùng)
2. **Click "Environment Variables"** (sidebar bên trái)
3. **Thêm từng biến**:

   **Database**:
   ```
   Key: DATABASE_URL
   Value: postgresql://user:pass@host/db?sslmode=require
   ```
   (Copy từ Neon - Bước 1)

   **Redis**:
   ```
   Key: REDIS_URL
   Value: redis://default:password@host:port
   ```
   (Copy từ Upstash - Bước 2)

   **S3/R2 Storage**:
   ```
   Key: S3_ENDPOINT
   Value: https://account-id.r2.cloudflarestorage.com
   
   Key: S3_REGION
   Value: auto
   
   Key: S3_BUCKET
   Value: multitool-files
   
   Key: S3_ACCESS_KEY_ID
   Value: your-access-key-id
   
   Key: S3_SECRET_ACCESS_KEY
   Value: your-secret-access-key
   ```
   (Copy từ Cloudflare - Bước 3)

   **Auth**:
   ```
   Key: SESSION_SECRET
   Value: your-random-32-char-secret
   ```
   (Dùng cùng secret với Railway, hoặc tạo mới)

   **App Config** (tùy chọn):
   ```
   Key: NEXT_PUBLIC_BASE_URL
   Value: https://your-app.vercel.app
   
   Key: ALLOWED_ORIGINS
   Value: https://your-app.vercel.app
   ```

4. **Chọn Environment** cho mỗi biến:
   - ✅ **Production** (bắt buộc)
   - ✅ **Preview** (khuyến nghị - cho PR previews)
   - ✅ **Development** (tùy chọn - cho local dev)

5. **Click "Save"** sau mỗi biến

### **5.3. Redeploy Application**

Sau khi thêm env vars:

1. **Vào tab "Deployments"**
2. **Click "..."** (3 chấm) trên deployment mới nhất
3. **Chọn "Redeploy"**
4. **Confirm** → Vercel sẽ rebuild và deploy lại
5. **Đợi deploy hoàn thành** (2-5 phút)

### **5.4. Verify Deployment**

1. **Xem logs** của deployment:
   - Click vào deployment
   - Xem tab "Build Logs"
   - Tìm: `✓ Compiled successfully`
2. **Test app**:
   - Mở URL: `https://your-app.vercel.app`
   - App phải load được (không bị lỗi 500)
3. **Test API** (tùy chọn):
   - Mở: `https://your-app.vercel.app/api/health` (nếu có)
   - Hoặc test upload file

**✅ Hoàn thành Bước 5!** Vercel app đã được cấu hình đầy đủ.

---

## 🧪 Bước 6: Testing & Verification

### **6.1. Test Database Connection**

**Cách 1: Qua Prisma Studio**
```bash
# Set DATABASE_URL
export DATABASE_URL="postgresql://..."

# Mở Prisma Studio
npx prisma studio
```
Mở `http://localhost:5555` → Xem tables đã có data chưa.

**Cách 2: Qua Vercel Logs**
1. Vào Vercel Dashboard → Project → Deployments
2. Click vào deployment mới nhất → "Logs"
3. Tìm log: `✅ Database connected` hoặc không có lỗi database

**Cách 3: Test API**
```bash
# Test tạo user (nếu có API)
curl -X POST https://your-app.vercel.app/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"test123"}'
```

### **6.2. Test Redis Connection**

**Cách 1: Qua Worker Logs**
1. Vào Railway Dashboard → Service → Logs
2. Tìm log: `✅ Connected to Redis` hoặc `Redis Client connected`

**Cách 2: Test Queue**
1. Tạo một job trong app
2. Check Railway logs → Worker phải poll và process job
3. Check Upstash Dashboard → Commands/day phải tăng

### **6.3. Test File Upload**

1. **Vào app**: `https://your-app.vercel.app`
2. **Upload một file nhỏ** (ví dụ: `test.pdf`, < 1MB)
3. **Check Cloudflare R2**:
   - Vào R2 Dashboard → Bucket `multitool-files`
   - File phải xuất hiện trong bucket
   - Tên file có format: `uploads/xxx-xxx-xxx/filename.pdf`
4. **Verify upload thành công**:
   - App phải hiển thị file đã upload
   - Không có lỗi trong console

### **6.4. Test Worker Processing**

1. **Tạo một job** (ví dụ: Compress PDF)
   - Upload file PDF
   - Click "Compress" hoặc tool khác
   - Job sẽ được tạo và enqueue vào Redis
2. **Check Railway Logs**:
   - Vào Railway → Service → Logs
   - Tìm log:
     ```
     ✅ Job started: job-id-xxx
     ✅ Processing file: file-id-xxx
     ✅ Job completed: job-id-xxx
     ```
3. **Check Job Status trong App**:
   - Job phải chuyển từ `queued` → `processing` → `success`
   - Có thể download result file
4. **Check R2 Bucket**:
   - File result phải xuất hiện: `results/job-id-xxx/result-file.pdf`

### **6.5. End-to-End Test**

**Test flow hoàn chỉnh:**

1. **Upload file** → ✅ File xuất hiện trong R2
2. **Tạo job** → ✅ Job được enqueue vào Redis
3. **Worker process** → ✅ Worker log hiển thị processing
4. **Job complete** → ✅ Job status = `success` trong app
5. **Download result** → ✅ Có thể download file result

**Nếu tất cả bước trên đều OK → Setup thành công! 🎉**

---

## 🔧 Troubleshooting

### **Lỗi Database Connection**

**Lỗi**: `Error: P1001: Can't reach database server`

**Nguyên nhân**:
- Connection string sai
- Database bị suspend (Neon free tier có thể suspend sau 7 ngày không dùng)

**Cách fix**:
1. Check connection string trong Vercel/Railway env vars
2. Vào Neon Dashboard → Check database status
3. Nếu bị suspend → Click "Resume" hoặc "Restore"
4. Test lại connection string:
   ```bash
   psql "postgresql://user:pass@host/db?sslmode=require"
   ```

---

**Lỗi**: `Error: P1000: Authentication failed`

**Nguyên nhân**:
- Password sai
- User không có quyền

**Cách fix**:
1. Vào Neon Dashboard → Settings → Reset password
2. Copy connection string mới
3. Update env vars trong Vercel/Railway
4. Redeploy

---

### **Lỗi Redis Connection**

**Lỗi**: `Error: connect ECONNREFUSED` hoặc `Redis Client Error`

**Nguyên nhân**:
- `REDIS_URL` sai format
- Upstash database bị pause (free tier có thể pause sau 7 ngày)

**Cách fix**:
1. Check `REDIS_URL` format:
   ```
   ✅ Đúng: redis://default:password@host:port
   ❌ Sai: redis://host:port (thiếu password)
   ```
2. Vào Upstash Dashboard → Check database status
3. Nếu bị pause → Click "Resume"
4. Test connection:
   ```bash
   redis-cli -u "redis://default:password@host:port"
   PING
   # Phải trả về: PONG
   ```

---

**Lỗi**: `Error: UPSTASH_REDIS_REST_URL not found`

**Nguyên nhân**:
- Code đang tìm REST API nhưng chỉ có Redis URL

**Cách fix**:
- Code hiện tại dùng `REDIS_URL` (Redis protocol) → OK
- Nếu Upstash chỉ có REST API, cần update `src/lib/queue.ts`:
  ```typescript
  // Thay vì:
  const redisUrl = process.env.REDIS_URL;
  
  // Dùng:
  const restUrl = process.env.UPSTASH_REDIS_REST_URL;
  const restToken = process.env.UPSTASH_REDIS_REST_TOKEN;
  // Và dùng @upstash/redis client
  ```

---

### **Lỗi S3/R2 Storage**

**Lỗi**: `Error: Missing S3_BUCKET env` hoặc `Missing S3 credentials`

**Nguyên nhân**:
- Thiếu env vars trong Vercel/Railway

**Cách fix**:
1. Check tất cả S3 env vars đã được thêm:
   - `S3_BUCKET`
   - `S3_ENDPOINT`
   - `S3_REGION`
   - `S3_ACCESS_KEY_ID`
   - `S3_SECRET_ACCESS_KEY`
2. Verify giá trị đúng (copy từ Cloudflare R2)
3. Redeploy

---

**Lỗi**: `Error: Access Denied` hoặc `403 Forbidden`

**Nguyên nhân**:
- API token không đủ quyền
- Bucket name sai

**Cách fix**:
1. Vào Cloudflare R2 → Manage API Tokens
2. Check token có permission "Object Read & Write"
3. Verify bucket name trong `S3_BUCKET` env var
4. Tạo API token mới nếu cần

---

**Lỗi**: `Error: Invalid endpoint` hoặc `UnknownEndpoint`

**Nguyên nhân**:
- `S3_ENDPOINT` sai format

**Cách fix**:
1. Check endpoint format:
   ```
   ✅ Đúng: https://account-id.r2.cloudflarestorage.com
   ❌ Sai: https://r2.cloudflarestorage.com (thiếu account-id)
   ```
2. Lấy Account ID từ Cloudflare Dashboard
3. Update `S3_ENDPOINT` env var

---

### **Lỗi Worker**

**Lỗi**: Worker không start hoặc crash ngay

**Nguyên nhân**:
- Thiếu env vars
- Start command sai
- Build fail

**Cách fix**:
1. Check Railway Logs → Tìm lỗi cụ thể
2. Verify tất cả env vars đã được thêm
3. Check Start Command: `node worker/index.js`
4. Check Build Command: `npm install && npx prisma generate`
5. Verify `worker/index.js` tồn tại (hoặc cần build TypeScript trước)

---

**Lỗi**: Worker không process jobs

**Nguyên nhân**:
- Redis connection fail
- Queue empty (không có jobs)

**Cách fix**:
1. Check Railway Logs → Tìm lỗi Redis
2. Verify `REDIS_URL` đúng
3. Test tạo job trong app → Check queue có job không
4. Check Upstash Dashboard → Commands/day có tăng không

---

**Lỗi**: Worker timeout hoặc job fail

**Nguyên nhân**:
- File quá lớn
- Processing logic có bug
- Database connection timeout

**Cách fix**:
1. Check Railway Logs → Tìm lỗi cụ thể
2. Test với file nhỏ hơn (< 10MB)
3. Check database connection (Neon có thể bị suspend)
4. Verify S3 credentials đúng

---

### **Lỗi Vercel Deployment**

**Lỗi**: Build fail

**Nguyên nhân**:
- Thiếu dependencies
- TypeScript errors
- Prisma generate fail

**Cách fix**:
1. Check Vercel Build Logs → Tìm lỗi cụ thể
2. Test build local:
   ```bash
   npm install
   npx prisma generate
   npm run build
   ```
3. Fix lỗi TypeScript/ESLint nếu có
4. Push code mới → Vercel sẽ rebuild

---

**Lỗi**: API routes return 500

**Nguyên nhân**:
- Thiếu env vars
- Database/Redis connection fail
- Code error

**Cách fix**:
1. Check Vercel Function Logs → Tìm lỗi cụ thể
2. Verify tất cả env vars đã được thêm
3. Test API local với env vars từ Vercel
4. Check database/Redis connection

---

## 📊 Giới Hạn Free Tier & Monitoring

### **Neon PostgreSQL**

**Free Tier:**
- ✅ 0.5GB storage
- ✅ Unlimited projects
- ⚠️ Database có thể **suspend sau 7 ngày không dùng** (tự động resume khi có request)

**Monitor:**
- Vào Neon Dashboard → Project → Usage
- Check storage usage
- Set alert nếu gần hết 0.5GB

**Upgrade khi:**
- Storage > 0.5GB → Pro plan ($19/tháng, 10GB)

---

### **Upstash Redis**

**Free Tier:**
- ✅ 10,000 commands/day
- ✅ 256MB storage
- ⚠️ Database có thể **pause sau 7 ngày không dùng** (tự động resume)

**Monitor:**
- Vào Upstash Dashboard → Database → Metrics
- Check "Commands Today"
- Set alert nếu gần 10K commands

**Upgrade khi:**
- Commands > 10K/day → Pay-as-you-go ($0.2/100K commands)

---

### **Cloudflare R2**

**Free Tier:**
- ✅ 10GB storage
- ✅ 1M Class A operations/month (PUT, POST, DELETE)
- ✅ Unlimited Class B operations (GET, LIST)
- ✅ No egress fees

**Monitor:**
- Vào Cloudflare Dashboard → R2 → Usage
- Check storage và operations

**Upgrade khi:**
- Storage > 10GB → Pay-as-you-go ($0.015/GB)
- Operations > 1M/month → Pay-as-you-go ($4.50/1M Class A ops)

---

### **Railway**

**Free Tier:**
- ✅ $5 credit/tháng
- ✅ Auto-deploy từ GitHub
- ⚠️ Pay-as-you-go (chỉ trả khi vượt $5)

**Monitor:**
- Vào Railway Dashboard → Project → Usage
- Check CPU, Memory, Network usage
- Set budget alert

**Upgrade khi:**
- Usage > $5/tháng → Pay-as-you-go (rất rẻ, ~$0.01/GB RAM/hour)

---

### **Vercel**

**Free Tier:**
- ✅ 100GB bandwidth/tháng
- ✅ 100 hours serverless execution/tháng
- ✅ Unlimited deployments

**Monitor:**
- Vào Vercel Dashboard → Project → Analytics
- Check bandwidth và function execution time

**Upgrade khi:**
- Bandwidth > 100GB → Pro ($20/tháng, 1TB bandwidth)

---

## 💡 Tips Tối Ưu

### **1. Giảm Database Usage**

- **Cleanup old records**:
  ```sql
  -- Xóa jobs cũ hơn 30 ngày
  DELETE FROM jobs WHERE created_at < NOW() - INTERVAL '30 days';
  
  -- Xóa files không có jobs
  DELETE FROM files WHERE id NOT IN (SELECT DISTINCT file_id FROM jobs);
  ```

- **Optimize queries**: Thêm indexes cho các cột thường query

---

### **2. Giảm Redis Usage**

- **Batch operations**: Gộp nhiều commands thành 1 pipeline
- **TTL cho keys**: Set expire time cho cache keys
- **Monitor commands**: Check Upstash dashboard thường xuyên

---

### **3. Giảm R2 Storage**

- **Cleanup old files**:
  - Tự động xóa files cũ hơn 7 ngày
  - Xóa results của jobs đã complete > 30 ngày
- **Compress files**: Nén files trước khi upload
- **Lifecycle policies**: Setup R2 lifecycle để auto-delete files cũ

---

### **4. Giảm Railway Usage**

- **Optimize worker**:
  - Chỉ process khi có jobs (đã có sẵn)
  - Batch processing nếu có thể
- **Monitor logs**: Check logs thường xuyên để phát hiện lỗi sớm

---

## ✅ Final Checklist

Trước khi hoàn thành, verify tất cả:

- [ ] **Neon PostgreSQL**: 
  - [ ] Project created
  - [ ] Migration run thành công
  - [ ] `DATABASE_URL` đã copy

- [ ] **Upstash Redis**:
  - [ ] Database created
  - [ ] `REDIS_URL` đã copy
  - [ ] Test connection OK

- [ ] **Cloudflare R2**:
  - [ ] Bucket created
  - [ ] API token created
  - [ ] Tất cả S3 env vars đã copy

- [ ] **Railway Worker**:
  - [ ] Service deployed
  - [ ] Tất cả env vars đã thêm
  - [ ] Worker logs hiển thị "Worker started"

- [ ] **Vercel**:
  - [ ] Tất cả env vars đã thêm
  - [ ] App redeployed
  - [ ] App load được (không lỗi 500)

- [ ] **Testing**:
  - [ ] Upload file thành công
  - [ ] Tạo job thành công
  - [ ] Worker process job thành công
  - [ ] Download result thành công

**Nếu tất cả đều ✅ → Setup hoàn tất! 🎉**

---

## 🔗 Useful Links

- **Neon**: https://neon.tech
- **Upstash**: https://upstash.com
- **Cloudflare R2**: https://developers.cloudflare.com/r2
- **Railway**: https://railway.app
- **Vercel**: https://vercel.com

---

**Last Updated**: December 2025

