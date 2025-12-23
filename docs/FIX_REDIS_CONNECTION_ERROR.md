# 🔧 Fix Redis Connection Error (ECONNREFUSED)

## ⚠️ Vấn Đề

Lỗi: `Redis Client Error AggregateError: code: 'ECONNREFUSED'`

**Nguyên nhân:**
- File `.env` có `REDIS_URL=redis://localhost:6379` nhưng không có Redis chạy local
- Code đang cố kết nối đến Redis local nhưng không có service

---

## ✅ Giải Pháp

### Cách 1: Thêm REDIS_URL từ Upstash vào .env (Khuyến Nghị)

1. **Mở file `.env`** trong project
2. **Tìm dòng:**
   ```bash
   REDIS_URL=redis://localhost:6379
   ```
3. **Thay bằng:**
   ```bash
   REDIS_URL=rediss://default:AbeqAAIncDE5ODJiNWM2ZGY0MGY0ZjM2OGEyMzJiMGM5YWQwNjFhNnAxNDcwMTg@funky-cub-47018.upstash.io:6379
   ```
4. **Lưu file**
5. **Restart dev server:**
   ```bash
   # Dừng server hiện tại (Ctrl+C)
   npm run dev
   ```

---

### Cách 2: Cài Redis Local (Nếu muốn dùng local)

**Windows:**
1. Download Redis từ: https://github.com/microsoftarchive/redis/releases
2. Hoặc dùng WSL: `wsl --install` rồi `sudo apt-get install redis-server`
3. Start Redis: `redis-server`

**Mac:**
```bash
brew install redis
brew services start redis
```

**Linux:**
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

---

### Cách 3: Cải Thiện Error Handling (Tùy chọn)

Code hiện tại đã có fallback mechanism (dùng in-memory cache khi Redis lỗi), nhưng có thể cải thiện để không log error liên tục.

**File:** `src/lib/queue.ts`

```typescript
let redisClient: ReturnType<typeof createClient> | null = null;
let redisConnectionFailed = false;

export async function getRedisClient() {
  // Nếu đã fail trước đó, không thử lại
  if (redisConnectionFailed) {
    throw new Error("Redis connection failed, using fallback");
  }

  if (!redisClient) {
    const redisUrl = process.env.REDIS_URL || "redis://localhost:6379";
    redisClient = createClient({ url: redisUrl });

    redisClient.on("error", (err) => {
      console.error("Redis Client Error", err);
      redisConnectionFailed = true;
      redisClient = null; // Reset để có thể retry sau
    });

    try {
      await redisClient.connect();
    } catch (err) {
      console.error("Redis connection failed, using in-memory fallback", err);
      redisConnectionFailed = true;
      redisClient = null;
      throw err;
    }
  }
  return redisClient;
}
```

**Lưu ý:** Code hiện tại trong `rate-limit.ts` đã có fallback, nên login vẫn hoạt động dù Redis lỗi. Nhưng tốt nhất là fix Redis connection.

---

## 🧪 Test Sau Khi Fix

1. **Restart dev server:**
   ```bash
   npm run dev
   ```

2. **Thử đăng nhập lại**

3. **Kiểm tra logs:**
   - ✅ Không còn lỗi `ECONNREFUSED`
   - ✅ Login hoạt động bình thường

---

## 📝 REDIS_URL Format

**Upstash Redis:**
```bash
REDIS_URL=rediss://default:password@host:port
```

**Local Redis:**
```bash
REDIS_URL=redis://localhost:6379
```

**Lưu ý:** 
- `rediss://` (2 chữ s) = Redis với TLS/SSL
- `redis://` (1 chữ s) = Redis không có TLS

Upstash dùng TLS nên phải dùng `rediss://`

---

## ✅ Checklist

- [ ] Đã thêm `REDIS_URL` từ Upstash vào `.env`
- [ ] Đã restart dev server
- [ ] Đã test login lại
- [ ] Không còn lỗi `ECONNREFUSED` trong logs

---

## 🆘 Nếu Vẫn Lỗi

1. **Kiểm tra Upstash database có bị pause không:**
   - Vào https://console.upstash.com
   - Kiểm tra database status
   - Nếu bị pause → Click "Resume"

2. **Kiểm tra REDIS_URL đúng format:**
   - Phải bắt đầu bằng `rediss://` (2 chữ s)
   - Phải có password
   - Phải có host và port

3. **Test connection:**
   ```bash
   # Nếu có redis-cli
   redis-cli -u "rediss://default:password@host:port" PING
   # Phải trả về: PONG
   ```

