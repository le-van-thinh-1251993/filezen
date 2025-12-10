# 🗂️ Project Structure

```
multi-tool-online/
│
├── 🎨 FRONTEND (Next.js App)
│   ├── src/
│   │   ├── app/                    # Next.js App Router
│   │   │   ├── api/               # API Routes (47 endpoints)
│   │   │   ├── tools/             # Tool pages
│   │   │   └── admin/             # Admin dashboard
│   │   ├── components/            # React components
│   │   ├── hooks/                 # Custom hooks
│   │   ├── lib/                   # Utilities & services
│   │   └── locales/               # i18n translations
│   ├── public/                    # Static assets
│   └── package.json               # Frontend dependencies
│
├── ⚙️ BACKEND (Worker Service)
│   └── worker/
│       ├── index.js              # Main worker entry point
│       └── README.md             # Worker documentation
│
├── 🗄️ SHARED (Database & Config)
│   ├── prisma/                   # Database schema & migrations
│   │   ├── schema.prisma         # Prisma schema (5 models)
│   │   └── migrations/           # Migration history
│   ├── .env                      # Environment variables (gitignored)
│   ├── .env.example              # Template for team
│   └── temp/                     # Temporary processing files (gitignored)
│
└── 📝 DOCUMENTATION
    ├── README.md                 # Main documentation
    ├── docs/                     # Additional docs
    └── .github/                  # PR templates
```

---

## 📦 Deployment Targets

### **Frontend (Next.js)**
- **Platform:** Vercel / Netlify / AWS Amplify
- **Build:** `npm run build`
- **Start:** `npm start`
- **Port:** 3000

### **Backend (Worker)**
- **Platform:** Railway / Render / AWS ECS / Docker
- **Start:** `node worker/index.js`
- **No exposed port** (internal service)

### **Shared Services**
- **Database:** PostgreSQL (Supabase / Neon / AWS RDS)
- **Queue:** Redis (Upstash / AWS ElastiCache)
- **Storage:** S3 / Cloudflare R2 / MinIO

---

## 🔧 Development

```bash
# Frontend
npm run dev              # Start Next.js dev server (port 3000)

# Backend
node worker/index.js     # Start worker service

# Database
npx prisma studio        # Open Prisma Studio
npx prisma migrate dev   # Run migrations
```

---

## 📊 Component Responsibilities

| Component | Responsibility | Technology |
|-----------|---------------|------------|
| **Frontend** | UI, API routes, file upload | Next.js 16, React, Tailwind |
| **Worker** | Background job processing | Node.js, Redis Queue |
| **Database** | Data persistence | PostgreSQL + Prisma |
| **Queue** | Job distribution | Redis |
| **Storage** | File storage | S3-compatible |

---

## 🚀 Git Workflow

```bash
# Stage all changes
git add .

# Commit with message
git commit -m "feat: add job queue system"

# Push to remote
git push origin master
```

**What gets committed:**
- ✅ `src/` - Frontend code
- ✅ `worker/` - Backend code
- ✅ `prisma/` - Database schema & migrations
- ✅ `package.json` - Dependencies
- ✅ `.env.example` - Config template
- ❌ `.env` - Secrets (gitignored)
- ❌ `temp/` - Temporary files (gitignored)
- ❌ `node_modules/` - Dependencies (gitignored)
