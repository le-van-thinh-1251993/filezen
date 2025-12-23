# 🔧 Fix: Environment Variables Không Được Apply Trên Vercel

## ⚠️ Lỗi: `Environment variable not found: DATABASE_URL`

**Nguyên nhân:** Env vars đã thêm nhưng chưa được apply hoặc chưa chọn đúng environment.

---

## ✅ Cách Fix

### Bước 1: Kiểm Tra Environment Variables Đã Được Thêm

1. **Vào Vercel Dashboard** → Project → **Settings** → **Environment Variables**
2. **Kiểm tra** có các biến sau không:
   - `DATABASE_URL`
   - `REDIS_URL`
   - `S3_ENDPOINT`
   - `S3_REGION`
   - `S3_BUCKET`
   - `S3_ACCESS_KEY_ID`
   - `S3_SECRET_ACCESS_KEY`
   - `SESSION_SECRET`

---

### Bước 2: Kiểm Tra Environment Selection (QUAN TRỌNG!)

Khi thêm env var, **PHẢI CHỌN ĐÚNG ENVIRONMENT**:

1. **Click vào từng env var** để xem chi tiết
2. **Kiểm tra "Environment"** column:
   - ✅ **Production** - Cho production deployment
   - ✅ **Preview** - Cho preview deployments (PR, branches)
   - ✅ **Development** - Cho local development (CLI)

**Nếu bạn đang test trên production URL** (`filezen-io.vercel.app`):
- **PHẢI CHỌN "Production"** khi thêm env vars!

---

### Bước 3: Thêm Lại Env Vars (Nếu Cần)

Nếu env vars chưa có hoặc chưa chọn đúng environment:

1. **Click "Add New"** hoặc **"Add"**
2. **Thêm từng biến:**

#### DATABASE_URL (QUAN TRỌNG NHẤT!)
```
Key: DATABASE_URL
Value: postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### REDIS_URL
```
Key: REDIS_URL
Value: rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### S3 Variables
```
Key: S3_ENDPOINT
Value: https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com
Environment: ✅ Production, ✅ Preview, ✅ Development

Key: S3_REGION
Value: auto
Environment: ✅ Production, ✅ Preview, ✅ Development

Key: S3_BUCKET
Value: filezen
Environment: ✅ Production, ✅ Preview, ✅ Development

Key: S3_ACCESS_KEY_ID
Value: 53067eb8cc951a366962ef599c0b25bc
Environment: ✅ Production, ✅ Preview, ✅ Development

Key: S3_SECRET_ACCESS_KEY
Value: d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### SESSION_SECRET
```
Key: SESSION_SECRET
Value: t65dIV7b4xWERcljMNiQefKLGHO3szny
Environment: ✅ Production, ✅ Preview, ✅ Development
```

**Lưu ý:** Khi thêm mỗi biến, **PHẢI TICK vào "Production"** (và Preview/Development nếu muốn)!

---

### Bước 4: Redeploy (BẮT BUỘC!)

**Sau khi thêm/sửa env vars, BẮT BUỘC phải redeploy:**

1. **Vào tab "Deployments"**
2. **Tìm deployment mới nhất** (hoặc deployment production)
3. **Click "..."** (3 chấm) → **"Redeploy"**
4. **Hoặc** click **"Redeploy"** button (nếu có)
5. **Đợi deploy xong** (2-5 phút)

**Lưu ý:** 
- Env vars chỉ áp dụng sau khi redeploy
- Nếu không redeploy, env vars sẽ không được apply!

---

### Bước 5: Verify Env Vars Đã Được Apply

Sau khi redeploy xong:

1. **Vào tab "Deployments"**
2. **Click vào deployment mới nhất**
3. **Xem "Build Logs"** hoặc **"Function Logs"**
4. **Tìm:**
   - ✅ Không còn lỗi `Environment variable not found: DATABASE_URL`
   - ✅ Không còn lỗi `connect ECONNREFUSED 127.0.0.1:6379`
   - ✅ Có log `✅ Connected to database` (nếu có)

---

## 🆘 Nếu Vẫn Lỗi

### Kiểm Tra Lại:

1. **Env vars đã được thêm chưa?**
   - Vào Settings → Environment Variables
   - Đếm số lượng (phải có ít nhất 8 biến)

2. **Đã chọn "Production" chưa?**
   - Click vào từng env var
   - Xem "Environment" column
   - Phải có tick ✅ ở "Production"

3. **Đã redeploy chưa?**
   - Vào Deployments
   - Xem deployment mới nhất có timestamp sau khi thêm env vars không

4. **Đang test đúng URL chưa?**
   - Production URL: `https://filezen-io.vercel.app`
   - Preview URL: `https://filezen-io-git-xxx.vercel.app`
   - Phải test trên đúng URL tương ứng với environment đã chọn

---

## 📋 Quick Checklist

- [ ] Đã thêm `DATABASE_URL` với Environment = ✅ Production
- [ ] Đã thêm `REDIS_URL` với Environment = ✅ Production
- [ ] Đã thêm tất cả S3 variables với Environment = ✅ Production
- [ ] Đã thêm `SESSION_SECRET` với Environment = ✅ Production
- [ ] Đã redeploy project
- [ ] Đã đợi deploy xong (2-5 phút)
- [ ] Đã test lại login

---

## 💡 Tip: Thêm Tất Cả Environments

Để tránh lỗi, khi thêm env var, **TICK TẤT CẢ**:
- ✅ Production
- ✅ Preview  
- ✅ Development

Như vậy env vars sẽ hoạt động ở mọi môi trường!

