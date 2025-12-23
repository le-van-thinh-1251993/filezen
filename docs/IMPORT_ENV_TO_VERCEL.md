# 📥 Cách Import Environment Variables Vào Vercel

## 🚀 Cách 1: Import Từ File (Nếu Vercel Hỗ Trợ)

1. **Vào Vercel Dashboard** → Project → **Settings** → **Environment Variables**
2. **Tìm nút "Import"** hoặc **"Bulk Import"** (nếu có)
3. **Upload file** `.env.production` hoặc `vercel-env-import.txt`
4. **Chọn Environment**: Production, Preview, Development
5. **Click "Import"**

**Lưu ý:** Không phải tất cả Vercel plans đều có tính năng import. Nếu không có, dùng Cách 2.

---

## ✏️ Cách 2: Copy Từng Biến (Khuyến Nghị)

### Bước 1: Mở File

Mở file **`vercel-env-import.txt`** trong project.

### Bước 2: Thêm Từng Biến

1. **Vào Vercel Dashboard** → Project → **Settings** → **Environment Variables**
2. **Click "Add New"** hoặc **"Add"**
3. **Copy từng dòng** từ file `vercel-env-import.txt`:

#### Biến 1: DATABASE_URL
```
Key: DATABASE_URL
Value: postgresql://neondb_owner:npg_Tbi3KJAC8qnR@ep-mute-thunder-adezyhfw-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### Biến 2: REDIS_URL
```
Key: REDIS_URL
Value: rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### Biến 3: S3_ENDPOINT
```
Key: S3_ENDPOINT
Value: https://8942dd7e99197bf78cdf46fade0d18d2.r2.cloudflarestorage.com
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### Biến 4: S3_REGION
```
Key: S3_REGION
Value: auto
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### Biến 5: S3_BUCKET
```
Key: S3_BUCKET
Value: filezen
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### Biến 6: S3_ACCESS_KEY_ID
```
Key: S3_ACCESS_KEY_ID
Value: 53067eb8cc951a366962ef599c0b25bc
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### Biến 7: S3_SECRET_ACCESS_KEY
```
Key: S3_SECRET_ACCESS_KEY
Value: d541e7b3f437262c9d77dda97d4561fdef8456c08ec271fb4aa5f57de26a93d1
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### Biến 8: SESSION_SECRET (QUAN TRỌNG!)
```
Key: SESSION_SECRET
Value: t65dIV7b4xWERcljMNiQefKLGHO3szny
Environment: ✅ Production, ✅ Preview, ✅ Development
```

#### Biến 9: NEXT_PUBLIC_BASE_URL (Tùy chọn)
```
Key: NEXT_PUBLIC_BASE_URL
Value: https://filezen-io.vercel.app
Environment: ✅ Production, ✅ Preview
```

#### Biến 10: ALLOWED_ORIGINS (Tùy chọn)
```
Key: ALLOWED_ORIGINS
Value: https://filezen-io.vercel.app
Environment: ✅ Production, ✅ Preview
```

#### Biến 11: NODE_ENV
```
Key: NODE_ENV
Value: production
Environment: ✅ Production, ✅ Preview
```

#### Biến 12: PUPPETEER_SKIP_DOWNLOAD
```
Key: PUPPETEER_SKIP_DOWNLOAD
Value: 1
Environment: ✅ Production, ✅ Preview
```

#### Biến 13: PUPPETEER_SKIP_CHROMIUM_DOWNLOAD
```
Key: PUPPETEER_SKIP_CHROMIUM_DOWNLOAD
Value: 1
Environment: ✅ Production, ✅ Preview
```

---

## 📋 Format File .env

File `vercel-env-import.txt` có format:
```
KEY=value
KEY=value
```

**Lưu ý:**
- Không có khoảng trắng quanh dấu `=`
- Mỗi biến một dòng
- Không có comment (dòng bắt đầu bằng `#`)

---

## ✅ Sau Khi Thêm Xong

1. **Kiểm tra** tất cả biến đã được thêm (đếm số lượng)
2. **Vào tab "Deployments"**
3. **Click "..."** → **"Redeploy"**
4. **Đợi deploy xong** (2-5 phút)
5. **Test lại login**

---

## 🆘 Nếu Vẫn Lỗi

1. **Kiểm tra** tất cả biến đã tick **Production** chưa
2. **Kiểm tra** `DATABASE_URL` và `REDIS_URL` đúng format chưa
3. **Kiểm tra** `SESSION_SECRET` có giá trị chưa
4. **Xem Vercel Logs** để tìm lỗi cụ thể

