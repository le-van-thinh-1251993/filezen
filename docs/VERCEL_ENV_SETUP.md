# 🔧 Setup Environment Variables Trên Vercel

## ⚠️ Vấn Đề: "Internal server error" trên Vercel

**Nguyên nhân:** Vercel chưa có environment variables cần thiết.

---

## 🚀 Các Bước Setup

### Bước 1: Vào Vercel Dashboard

1. Truy cập: https://vercel.com/dashboard
2. Login vào tài khoản
3. Chọn project **"filezen"** (hoặc tên project của bạn)

---

### Bước 2: Vào Environment Variables

1. Click tab **"Settings"** (trên cùng)
2. Trong **sidebar bên trái**, tìm và click **"Environment Variables"** (KHÔNG phải "Environments")
   - "Environments" = Quản lý môi trường (Production/Preview/Development)
   - "Environment Variables" = Thêm các biến môi trường (DATABASE_URL, REDIS_URL, etc.)
3. Bạn sẽ thấy danh sách các biến (nếu có) và nút **"Add New"** hoặc **"Add"**

---

### Bước 3: Thêm Từng Environment Variable

Click **"Add New"** và thêm từng biến một:

#### 1. Database (Neon PostgreSQL - Pooler)

```
Key: DATABASE_URL
Value: postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
```

**Environment:** ✅ Production, ✅ Preview, ✅ Development

---

#### 2. Redis (Upstash)

```
Key: REDIS_URL
Value: rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379
```

**Environment:** ✅ Production, ✅ Preview, ✅ Development

**Lưu ý:** `rediss://` có 2 chữ 's' (TLS/SSL)

---

#### 3. R2 Storage - Endpoint

```
Key: S3_ENDPOINT
Value: https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com
```

**Environment:** ✅ Production, ✅ Preview, ✅ Development

---

#### 4. R2 Storage - Region

```
Key: S3_REGION
Value: auto
```

**Environment:** ✅ Production, ✅ Preview, ✅ Development

---

#### 5. R2 Storage - Bucket

```
Key: S3_BUCKET
Value: filezen
```

**Environment:** ✅ Production, ✅ Preview, ✅ Development

---

#### 6. R2 Storage - Access Key ID

```
Key: S3_ACCESS_KEY_ID
Value: 53067eb8cc951a366962ef599c0b25bc
```

**Environment:** ✅ Production, ✅ Preview, ✅ Development

---

#### 7. R2 Storage - Secret Access Key

```
Key: S3_SECRET_ACCESS_KEY
Value: d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1
```

**Environment:** ✅ Production, ✅ Preview, ✅ Development

---

#### 8. Auth Secret (QUAN TRỌNG)

```
Key: SESSION_SECRET
Value: t65dIV7b4xWERcljMNiQefKLGHO3szny
```

**Environment:** ✅ Production, ✅ Preview, ✅ Development

**Lưu ý:** Dùng cùng secret với Railway hoặc tạo mới.

---

#### 9. App Base URL (Tùy chọn)

```
Key: NEXT_PUBLIC_BASE_URL
Value: https://filezen-io.vercel.app
```

**Environment:** ✅ Production, ✅ Preview

**Lưu ý:** Thay bằng URL thực tế của bạn trên Vercel.

---

#### 10. Allowed Origins (Tùy chọn)

```
Key: ALLOWED_ORIGINS
Value: https://filezen-io.vercel.app
```

**Environment:** ✅ Production, ✅ Preview

**Lưu ý:** Thay bằng URL thực tế của bạn trên Vercel.

---

### Bước 4: Redeploy Project

Sau khi thêm tất cả environment variables:

1. Vào tab **"Deployments"**
2. Tìm deployment mới nhất
3. Click **"..."** (3 chấm) → **"Redeploy"**
4. Hoặc Vercel sẽ tự động redeploy khi detect code mới

---

## ✅ Checklist Environment Variables

- [ ] `DATABASE_URL` (Neon pooler)
- [ ] `REDIS_URL` (Upstash)
- [ ] `S3_ENDPOINT`
- [ ] `S3_REGION`
- [ ] `S3_BUCKET`
- [ ] `S3_ACCESS_KEY_ID`
- [ ] `S3_SECRET_ACCESS_KEY`
- [ ] `SESSION_SECRET` (quan trọng nhất!)
- [ ] `NEXT_PUBLIC_BASE_URL` (tùy chọn)
- [ ] `ALLOWED_ORIGINS` (tùy chọn)

---

## 🧪 Test Sau Khi Setup

1. **Đợi redeploy hoàn thành** (2-5 phút)
2. **Mở app trên Vercel**: `https://filezen-io.vercel.app`
3. **Thử đăng nhập:**
   - Vào `/login`
   - Nhập email và password
   - Click "Log in"
4. **Kiểm tra:**
   - ✅ Không còn lỗi "Internal server error"
   - ✅ Login thành công
   - ✅ Redirect về trang chủ

---

## 🆘 Troubleshooting

### Vẫn còn lỗi "Internal server error"

**Kiểm tra:**

1. **Tất cả env vars đã được thêm chưa?**
   - Vào Settings → Environment Variables
   - Đếm số lượng biến (phải có ít nhất 8 biến)

2. **SESSION_SECRET đã được set chưa?**
   - Đây là biến quan trọng nhất
   - Phải có giá trị (không phải placeholder)

3. **Redeploy đã chạy chưa?**
   - Environment variables chỉ áp dụng sau khi redeploy
   - Xem tab "Deployments" để biết deployment mới nhất

4. **Kiểm tra Vercel Logs:**
   - Vào tab "Deployments"
   - Click vào deployment mới nhất
   - Xem "Build Logs" và "Function Logs"
   - Tìm lỗi cụ thể

---

### Lỗi "Cannot connect to database"

**Nguyên nhân:** `DATABASE_URL` sai hoặc database bị suspended

**Giải pháp:**
1. Kiểm tra `DATABASE_URL` đúng format (có `-pooler` trong URL)
2. Vào Neon Dashboard → Kiểm tra database status
3. Nếu bị suspended → Click "Resume"

---

### Lỗi "Redis connection failed"

**Nguyên nhân:** `REDIS_URL` sai hoặc Upstash bị pause

**Giải pháp:**
1. Kiểm tra `REDIS_URL` bắt đầu bằng `rediss://` (2 chữ s)
2. Vào Upstash Dashboard → Kiểm tra database status
3. Nếu bị pause → Click "Resume"

---

### Lỗi "SESSION_SECRET is required"

**Nguyên nhân:** `SESSION_SECRET` chưa được set

**Giải pháp:**
1. Thêm `SESSION_SECRET` vào Vercel Environment Variables
2. Dùng giá trị: `t65dIV7b4xWERcljMNiQefKLGHO3szny`
3. Redeploy project

---

## 📝 Quick Copy-Paste List

Copy tất cả các biến này vào Vercel:

```bash
DATABASE_URL=postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require

REDIS_URL=rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379

S3_ENDPOINT=https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com

S3_REGION=auto

S3_BUCKET=filezen

S3_ACCESS_KEY_ID=53067eb8cc951a366962ef599c0b25bc

S3_SECRET_ACCESS_KEY=d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1

SESSION_SECRET=t65dIV7b4xWERcljMNiQefKLGHO3szny

NEXT_PUBLIC_BASE_URL=https://filezen-io.vercel.app

ALLOWED_ORIGINS=https://filezen-io.vercel.app
```

**Lưu ý:** Thay `https://filezen-io.vercel.app` bằng URL thực tế của bạn.

---

## ✅ Sau Khi Hoàn Thành

1. ✅ Tất cả environment variables đã được thêm
2. ✅ Project đã được redeploy
3. ✅ Login hoạt động bình thường
4. ✅ Không còn lỗi "Internal server error"

**Chúc mừng! 🎉 App của bạn đã hoạt động trên Vercel!**

