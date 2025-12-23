# 🔄 Cách Redeploy Trên Vercel

## ⚠️ Vấn Đề: Vercel Không Tự Động Deploy

Có thể do:
- Git push chưa trigger webhook
- Vercel chưa nhận được commit mới
- Cần redeploy thủ công

---

## ✅ Cách 1: Kiểm Tra Git Push

1. **Kiểm tra commit đã push chưa:**
   ```bash
   git log --oneline -5
   ```
   Phải thấy commit: `Fix Redis pTtl method and add database migration guide for Vercel`

2. **Nếu chưa push:**
   ```bash
   git push origin main
   ```

---

## ✅ Cách 2: Redeploy Thủ Công (Khuyến Nghị)

1. **Vào Vercel Dashboard:**
   - https://vercel.com/dashboard
   - Chọn project `filezen-io`

2. **Vào tab "Deployments"**

3. **Tìm deployment mới nhất**

4. **Click "..."** (3 chấm) → **"Redeploy"**

5. **Confirm** → Vercel sẽ rebuild và deploy lại

6. **Đợi deploy xong** (2-5 phút)

---

## ✅ Cách 3: Push Commit Mới Để Trigger

Nếu redeploy không hoạt động, tạo commit mới:

```bash
# Tạo file tạm
echo "# Trigger deploy" > .vercel-trigger

# Commit và push
git add .vercel-trigger
git commit -m "Trigger Vercel deploy"
git push origin main
```

Vercel sẽ tự động deploy khi nhận được commit mới.

---

## 📋 Checklist

- [ ] Đã kiểm tra git push thành công
- [ ] Đã thử redeploy thủ công
- [ ] Đã đợi deploy xong (2-5 phút)
- [ ] Đã test lại login

---

## 🆘 Nếu Vẫn Không Deploy

1. **Kiểm tra Vercel Settings:**
   - Vào **Settings** → **Git**
   - Đảm bảo repository đã được connect
   - Đảm bảo branch `main` được track

2. **Kiểm tra Build Logs:**
   - Vào **Deployments** → Click deployment mới nhất
   - Xem "Build Logs" có lỗi không

3. **Thử disconnect và reconnect Git:**
   - Vào **Settings** → **Git**
   - Disconnect repository
   - Connect lại repository

