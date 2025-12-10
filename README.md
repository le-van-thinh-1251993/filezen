# 🛠️ Multi-Tool Online Platform

**Next.js 16.0.6** | **PostgreSQL** | **Redis** | **S3/R2** | **TypeScript**

Nền tảng xử lý file đa năng với job queue, authentication, và real-time monitoring.

---

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Setup environment
cp .env.example .env.local
# Edit .env.local với database, Redis, S3 credentials

# Run database migrations
npx prisma migrate dev

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## 📦 Tech Stack

### Core
- **Next.js 16.0.6** (App Router, Server Actions)
- **TypeScript** - Type safety
- **Tailwind CSS** + **shadcn/ui** - Styling

### Database & Storage
- **PostgreSQL** - Primary database (Prisma ORM)
- **Redis** - Job queue, rate limiting
- **S3/Cloudflare R2/MinIO** - File storage

### Security & Auth
- **Argon2** - Password hashing
- **Session-based auth** (HttpOnly cookies)
- **Rate limiting** (LRU cache)
- **MIME verification** (magic bytes)

### Observability
- **Structured logging** (JSON format)
- **Request ID tracking** (X-Request-Id)
- **Queue monitoring dashboard**

---

## 🏗️ Architecture Overview

### 1. Authentication Flow
```
User → Register/Login → Session Cookie → Protected Routes
```
- Session token trong HttpOnly cookie
- 30 ngày expiration
- Role-based access (user/admin/support)

### 2. Upload Flow (Presigned URLs)
```
Client → Request presigned URL → Upload directly to S3 → Verify MIME → Create File record
```
- **Zero server bandwidth** cho file uploads
- MIME validation với magic bytes
- Automatic cleanup sau 24h nếu không dùng

### 3. Job Processing Flow
```
Client → Create Job → Redis Queue → Worker Poll → Process → Save Result → Client Poll Status
```
- **High/Low priority queues**
- Automatic retry (max 3 lần)
- Progress tracking (0-100%)
- Terminal states: success, failed, cancelled

---

## 📁 Project Structure

> **Monorepo:** Frontend (Next.js) + Backend (Worker) in one repository

```
multi-tool-online/
│
├── 🎨 FRONTEND (Next.js)
│   └── src/
│       ├── app/
│       │   ├── api/               # API routes (47 endpoints)
│       │   │   ├── auth/          # Register, login, logout
│       │   │   ├── uploads/       # Presigned URLs, MIME verify
│       │   │   ├── jobs/          # Job creation, status
│       │   │   ├── admin/         # Queue stats, cleanup
│       │   │   ├── pdf/           # PDF tools
│       │   │   ├── image/         # Image tools
│       │   │   ├── excel/         # Excel tools
│       │   │   ├── word/          # Word tools
│       │   │   └── text/          # Text tools
│       │   ├── tools/             # Tool pages (UI)
│       │   └── admin/             # Admin dashboard
│       ├── components/
│       │   ├── ui/                # shadcn components
│       │   ├── file-upload.tsx    # File uploader component
│       │   ├── job-progress.tsx   # Progress UI
│       │   └── job-based-tool-layout.tsx  # Tool wrapper
│       ├── hooks/
│       │   ├── useJobFlow.ts      # Upload→Job→Poll hook
│       │   └── useUpload.ts       # File upload hook
│       ├── lib/
│       │   ├── auth.ts            # Authentication utilities
│       │   ├── prisma.ts          # Prisma client
│       │   ├── queue.ts           # Redis job queue
│       │   ├── storage.ts         # S3 operations
│       │   ├── logger.ts          # Structured logging
│       │   ├── middleware.ts      # API middleware
│       │   ├── validation.ts      # Zod schemas
│       │   └── rate-limit.ts      # Rate limiting
│       ├── services/              # Business logic
│       │   ├── pdf.ts
│       │   ├── image.ts
│       │   ├── excel.ts
│       │   └── word.ts
│       └── locales/               # i18n translations (19 languages)
│
├── ⚙️ BACKEND (Worker Service)
│   └── worker/
│       ├── index.js              # Main worker entry
│       └── README.md             # Worker docs
│
├── 🗄️ SHARED
│   ├── prisma/
│   │   ├── schema.prisma         # Database schema (5 models)
│   │   └── migrations/           # Migration history
│   ├── .env                      # Secrets (gitignored)
│   ├── .env.example              # Config template
│   └── temp/                     # Temp files (gitignored)
│
└── 📝 DOCS
    ├── README.md                 # This file
    ├── docs/PROJECT_STRUCTURE.md # Detailed structure
    └── worker/README.md          # Worker documentation
```

**Deployment:**
- **Frontend:** Vercel/Netlify (port 3000)
- **Worker:** Railway/Render (background service)
- **Database:** Supabase/Neon/AWS RDS
- **Queue:** Upstash Redis/AWS ElastiCache
- **Storage:** S3/Cloudflare R2/MinIO

---

## 🔐 Security Features

### Input Validation
- **Zod schemas** cho tất cả API endpoints
- **MIME whitelist** validation
- **Filename sanitization** (remove ../path traversal)
- **URL sanitization** (prevent SSRF)
- **File size limits** (enforced cả client & server)

### Headers
- **CSP** (Content Security Policy)
- **HSTS** (Strict-Transport-Security)
- **X-Frame-Options: DENY**
- **X-Content-Type-Options: nosniff**
- **Referrer-Policy: strict-origin-when-cross-origin**

### Rate Limiting
- **Login:** 5 attempts / 10 minutes
- **Upload:** 20 requests / minute
- **Jobs:** 60 requests / minute

### CORS
- Whitelist-based (config via `ALLOWED_ORIGINS` env)
- Credentials support
- Preflight handling

---

## 🎯 Supported Tools

### PDF Tools
- ✅ **Merge** - Ghép nhiều PDF thành 1
- ✅ **Split** - Tách PDF theo page range
- ✅ **Compress** - Nén PDF giảm size
- ✅ **Edit** - Add watermark, rotate pages

### Image Tools
- ✅ **Resize** - Thay đổi kích thước
- ✅ **Compress** - Nén ảnh giảm size
- ✅ **Convert** - Convert format (PNG↔JPG↔WEBP)
- ✅ **Edit** - Crop, rotate, filters

### Office Tools
- ✅ **Excel Convert** - XLSX ↔ CSV ↔ JSON
- ✅ **Word Convert** - DOCX ↔ PDF ↔ TXT

### Text Tools
- ✅ **Base64 Encode/Decode**
- ✅ **JSON Beautify/Minify**

---

## 🔧 Environment Variables

```bash
# Database
DATABASE_URL="postgresql://user:pass@localhost:5432/dbname"

# Redis
REDIS_HOST="localhost"
REDIS_PORT="6379"
REDIS_PASSWORD=""

# S3/R2/MinIO
S3_ENDPOINT="https://s3.amazonaws.com"
S3_REGION="us-east-1"
S3_BUCKET="my-bucket"
S3_ACCESS_KEY="..."
S3_SECRET_KEY="..."
USE_PATH_STYLE="false"  # true for MinIO

# Auth
SESSION_SECRET="random-32-char-secret"

# Security
ALLOWED_ORIGINS="http://localhost:3000,https://yourdomain.com"

# Optional
CRON_SECRET="random-string-for-cron-endpoints"
```

---

## 📊 Queue Monitoring

Dashboard: `/admin/queue-monitoring`

**Metrics:**
- Queue lengths (high/low priority)
- Job statistics (total, processing, completed, failed)
- Average processing time
- Failure rate
- Tool usage breakdown
- Recent failures log

**Auto-refresh:** Every 5 seconds

---

## 🧪 Development

```bash
# Run development server
npm run dev

# Type checking
npm run type-check

# Build for production
npm run build

# Start production server
npm start

# Database commands
npx prisma studio          # Open Prisma Studio
npx prisma migrate dev     # Create migration
npx prisma generate        # Generate Prisma Client
```

---

## 🚀 Deployment

### Environment Setup
1. Setup PostgreSQL database
2. Setup Redis instance
3. Setup S3-compatible storage
4. Set environment variables
5. Run migrations: `npx prisma migrate deploy`

### Build & Deploy
```bash
npm run build
npm start
```

### Background Worker
```bash
# Run in separate process/container
node src/worker/index.js
```

### Cron Jobs (Optional)
Setup cron to hit:
- `POST /api/cron/cleanup-sessions` - Daily cleanup expired sessions

---

## 📝 API Documentation

### Authentication

**POST /api/auth/register**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**POST /api/auth/login**
```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**POST /api/auth/logout**
```json
{}
```

### File Upload

**POST /api/uploads**
```json
{
  "mimeType": "application/pdf",
  "fileSize": 1024000
}
```
Response:
```json
{
  "presignedUrl": "https://s3.../upload?...",
  "fileId": "uuid",
  "uploadKey": "uploads/uuid/file.pdf"
}
```

**POST /api/uploads/verify**
```json
{
  "fileId": "uuid"
}
```

### Job Management

**POST /api/jobs**
```json
{
  "fileId": "uuid",
  "tool": "pdf-merge",
  "params": {
    "fileIds": ["uuid1", "uuid2"]
  }
}
```

**GET /api/jobs/:id**
```json
{
  "jobId": "uuid",
  "status": "processing",
  "progress": 75,
  "resultUrl": "https://s3.../result.pdf"
}
```

---

## 🐛 Troubleshooting

### Database connection errors
```bash
# Check connection
psql $DATABASE_URL

# Reset database
npx prisma migrate reset
```

### Redis connection errors
```bash
# Check Redis
redis-cli ping

# Clear queue
redis-cli FLUSHDB
```

### S3 upload errors
- Check credentials in `.env`
- Verify bucket permissions (PutObject, GetObject)
- For MinIO, ensure `USE_PATH_STYLE=true`

### Build errors
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

---

## 📄 License

MIT

---

## 👥 Contributors

Built with ❤️ by the Multi-Tool team

---

---

## 🔮 Coming Soon - DevOps & Infrastructure

> **Status:** 🚧 Planned for future implementation

### 🏗️ Infrastructure & Deployment

**Load Balancer Setup:**
- Cloudflare/AWS ALB/Nginx routing Frontend, Backend, Worker
- Deploy Frontend (Next.js), Backend (FastAPI/Django), Worker (Celery)
- Provision PostgreSQL, Redis, S3/R2/MinIO
- VPC/Security groups/Firewall configuration

### 🚀 CI/CD Pipeline

**Build Steps:**
- Install dependencies
- TypeScript type checking
- Run tests & linting
- Build & push Docker images (FE/BE/Worker) to registry
- Apply database migrations before deploy
- Deploy Backend & Worker services
- Reload services with zero downtime

**Rollback Strategy:**
- Migrate down to previous version
- Deploy previous stable version
- DB snapshot ready for quick restore

### ⚡ Performance & Scaling

**Horizontal Scaling:**
- Stateless API (session stored in DB)
- Worker autoscaling based on queue depth
- Priority queues (PDF: high, Video: low)

**Database Optimization:**
- Indexes: `jobs(user_id, status)`, `sessions(token_hash)`
- Query optimization for slow queries

**File Processing:**
- Streaming for large files
- Multipart upload for files >5GB
- Cache tool metadata
- Job status cache (1-5s) to reduce DB load

### 📊 Monitoring & Alerting

**Key Metrics:**
- Job failure rate
- Queue depth
- Average processing time
- API latency (p50, p95, p99)
- Error rates (4xx/5xx)
- DB slow queries
- S3 upload failures

**Alert Thresholds:**
- Queue length > 500
- Job failure rate > 5%/hour
- CPU usage > 80% for 10 minutes
- RAM usage > 85%

**Log Aggregation:**
- ELK Stack / Loki / CloudWatch / StackDriver
- Request ID tracking across all services

### 🔄 Backup & Disaster Recovery

**Database Backups:**
- Automated daily backups
- 30-day retention policy
- WAL archiving for Point-in-Time Recovery (PITR)

**Secrets Management:**
- Store in AWS Secrets Manager / 1Password
- No hardcoded credentials

**DR Runbook:**
1. Provision infrastructure via Terraform/Docker Compose
2. Restore latest DB backup
3. Reconnect to S3 storage
4. Deploy Backend & Worker services
5. Flush Redis cache
6. Verify with test upload/convert workflow

**Recovery Objectives:**
- **RPO:** 1 hour (Recovery Point Objective)
- **RTO:** 4 hours (Recovery Time Objective)

### 🗄️ Storage Lifecycle & Cleanup

**S3 Lifecycle Rules:**
- Delete `uploads/` after 1 day
- Delete `processed/` after 7 days
- Abort incomplete multipart uploads after 1 day

**Cron Cleanup (Daily at 03:00):**
- Delete old files (>7 days)
- Delete old jobs (>30 days)
- Delete expired sessions

### 🛡️ Admin Dashboard

**Role:** `admin` only

**API Endpoints:**
- `GET /api/admin/stats` - System statistics
- `POST /api/admin/users/:id/ban` - Ban/unban users
- `POST /api/admin/jobs/:id/retry` - Retry failed jobs
- `GET /api/admin/audit-logs` - Audit log viewer

**Dashboard Features:**
- User management (list, ban, unban)
- Job inspector (running/failed jobs, retry button, job logs)
- System health charts (uploads/hour, S3 usage, queue size)

### 🔐 Security Hardening

**Transport Security:**
- Enforce HTTPS everywhere
- TLS certificates on Load Balancer

**Input Validation:**
- Validation on all endpoints
- Server-side MIME type verification
- Optional antivirus scanning integration

**Logging Security:**
- Never log raw tokens or passwords
- Hash sensitive data before logging
- Role-based access checks on all admin endpoints

### 🛠️ Tool-Specific Worker Flows

**PDF Merge:**
- Params: `{order, layout}`
- Download files → Merge (PyPDF2/pdf-lib) → Upload merged.pdf → Update result_key

**PDF Compress:**
- Params: `{quality}`
- Convert pages → Reduce quality → Rebuild → Upload result

**Image Convert:**
- Params: `{format}`
- Pillow/Sharp conversion → Upload

**Image Compress:**
- Params: `{quality}`
- Compress → Upload

**Video Transcode** (Low Priority Queue):
- Params: `{preset}`
- FFmpeg transcode → Upload

---

## 📚 Additional Documentation

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [Redis Queue Docs](https://redis.io/docs/manual/patterns/distributed-locks/)
- [S3 API Docs](https://docs.aws.amazon.com/AmazonS3/latest/API/)
