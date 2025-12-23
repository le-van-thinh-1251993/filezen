# 🛠️ Multi-Tool Online Platform

**Next.js 16** | **PostgreSQL** | **Redis** | **S3/R2** | **TypeScript**

Nền tảng xử lý file đa năng với job queue, authentication, và real-time monitoring.

## 🚀 Quick Start

```bash
npm install
cp .env.example .env.local
npx prisma migrate dev
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 📦 Tech Stack

- **Next.js 16** (App Router, Server Actions)
- **TypeScript** + **Tailwind CSS** + **shadcn/ui**
- **PostgreSQL** (Prisma ORM)
- **Redis** (Job queue, rate limiting)
- **S3/Cloudflare R2** (File storage)
- **Argon2** (Password hashing)

## 🎯 Supported Tools

### PDF Tools
- Merge, Split, Compress, Edit, Convert (Word/Excel/CSV/HTML/Text/Image)

### Image Tools
- Resize, Convert, Compress, Edit, To PDF, OCR, Beautify Screenshot

### Excel Tools
- Convert (CSV/JSON/PDF/HTML/Word), Merge, Split

### Word Tools
- To HTML/PDF/Excel/CSV/Text, Merge, Duplicate Finder

### Text Tools
- Word Counter, Case Converter, URL Encoder/Decoder, CSV to JSON, Base64, JSON Beautify, Text Compare, Bulk Renamer

### Generator Tools
- QR Code, Password, Lorem Ipsum, Cover Letter

## 🔧 Environment Variables

```bash
DATABASE_URL="postgresql://..."
REDIS_URL="rediss://..."
S3_ENDPOINT="https://..."
S3_REGION="auto"
S3_BUCKET="..."
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."
SESSION_SECRET="..."
ALLOWED_ORIGINS="http://localhost:3000"
```

## 🧪 Development

```bash
npm run dev          # Development server
npm run build        # Production build
npm run lint         # Lint check
npx prisma studio    # Database GUI
```

## 🚀 Deployment

1. Setup PostgreSQL, Redis, S3-compatible storage
2. Set environment variables
3. Run migrations: `npx prisma migrate deploy`
4. Build & deploy: `npm run build && npm start`

## 📊 Queue Monitoring

Dashboard: `/admin/queue-monitoring`

- Queue lengths (high/low priority)
- Job statistics
- Average processing time
- Failure rate
- Tool usage breakdown

## 🔐 Security

- **Input Validation:** Zod schemas, MIME whitelist
- **Rate Limiting:** Login (5/10min), Upload (20/min), Jobs (60/min)
- **Security Headers:** CSP, HSTS, X-Frame-Options
- **CORS:** Whitelist-based

## 📝 API Documentation

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `POST /api/auth/logout` - Logout

### File Upload
- `POST /api/uploads` - Get presigned URL
- `POST /api/uploads/verify` - Verify upload

### Job Management
- `POST /api/jobs` - Create job
- `GET /api/jobs/:id` - Get job status

## 🐛 Troubleshooting

- **Database errors:** Check `DATABASE_URL`, run `npx prisma migrate reset`
- **Redis errors:** Check `REDIS_URL`, verify connection
- **S3 errors:** Check credentials, bucket permissions
- **Build errors:** Clear cache `rm -rf .next node_modules && npm install`

## 📄 License

MIT
