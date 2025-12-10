# 🔧 Background Worker Service

**Purpose:** Process file conversion jobs from Redis queue

---

## 🚀 Quick Start

```bash
# Install dependencies (from root)
cd ..
npm install

# Run worker
node worker/index.js
```

---

## 📋 Architecture

```
Redis Queue → Worker Poll → Process File → Upload Result → Update Job Status
```

**Supported Jobs:**
- PDF: merge, split, compress, edit
- Image: resize, convert, compress, edit
- Excel: convert (XLSX ↔ CSV ↔ JSON)
- Word: convert (DOCX ↔ PDF ↔ TXT)
- Text: base64, JSON beautify

---

## 🔧 Configuration

Environment variables (in root `.env`):
```bash
REDIS_URL=redis://localhost:6379
DATABASE_URL=postgresql://...
S3_BUCKET=your-bucket
S3_ACCESS_KEY_ID=...
S3_SECRET_ACCESS_KEY=...
```

---

## 📊 Job Processing Flow

1. **Poll Queue:** Check `job:queue:high` and `job:queue:low`
2. **Download Files:** Fetch from S3 using `uploadKey`
3. **Process:** Run tool-specific logic (PDF/Image/etc)
4. **Upload Result:** Save to S3 `results/`
5. **Update DB:** Set job status to `success` with `resultKey`
6. **Retry on Failure:** Max 3 retries with exponential backoff

---

## 🛠️ Development

```bash
# Watch mode (auto-restart on changes)
npm run worker:dev

# Production mode
npm run worker:start
```

---

## 📦 Deployment

### Docker
```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --production
COPY worker ./worker
COPY prisma ./prisma
RUN npx prisma generate
CMD ["node", "worker/index.js"]
```

### Environment Variables
- `NODE_ENV=production`
- `REDIS_URL` - Redis connection string
- `DATABASE_URL` - PostgreSQL connection
- All S3 credentials

---

## 📈 Monitoring

**Key Metrics:**
- Jobs processed/minute
- Average processing time
- Failure rate
- Queue depth

**Health Check:**
```bash
# Check if worker is running
ps aux | grep "node worker/index.js"

# Check queue length
redis-cli LLEN job:queue:high
redis-cli LLEN job:queue:low
```

---

## 🐛 Troubleshooting

**Worker not processing jobs:**
- Check Redis connection
- Verify queue has jobs: `redis-cli LLEN job:queue:high`
- Check worker logs

**Jobs failing:**
- Check temp/ directory permissions
- Verify S3 credentials
- Check file size limits

**Memory issues:**
- Large files should use streaming
- Implement memory limits per job
- Use horizontal scaling for high load
