import { LRUCache } from "lru-cache";

const LOGIN_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const LOGIN_LIMIT = 5;

const UPLOAD_WINDOW_MS = 1 * 60 * 1000; // 1 minute
const UPLOAD_LIMIT = 20; // 20 files per minute

const JOB_WINDOW_MS = 1 * 60 * 1000; // 1 minute
const JOB_LIMIT = 60; // 60 jobs per minute

// Simple in-memory limiter for login attempts (best-effort; replace with Redis in production)
const loginLimiter = new LRUCache<string, { count: number; resetAt: number }>({
  max: 5000,
});

// Upload rate limiter: 20 files per minute per user/IP
const uploadLimiter = new LRUCache<string, { count: number; resetAt: number }>({
  max: 10000,
});

// Job creation rate limiter: 60 jobs per minute per user/IP
const jobLimiter = new LRUCache<string, { count: number; resetAt: number }>({
  max: 10000,
});

export function consumeLoginAttempt(key: string) {
  const now = Date.now();
  const existing = loginLimiter.get(key);

  if (!existing || existing.resetAt < now) {
    loginLimiter.set(key, { count: 1, resetAt: now + LOGIN_WINDOW_MS });
    return { allowed: true, remaining: LOGIN_LIMIT - 1, resetMs: LOGIN_WINDOW_MS };
  }

  if (existing.count >= LOGIN_LIMIT) {
    return { allowed: false, remaining: 0, resetMs: existing.resetAt - now };
  }

  const updated = { count: existing.count + 1, resetAt: existing.resetAt };
  loginLimiter.set(key, updated);
  return { allowed: true, remaining: LOGIN_LIMIT - updated.count, resetMs: updated.resetAt - now };
}

export function consumeUploadAttempt(key: string) {
  const now = Date.now();
  const existing = uploadLimiter.get(key);

  if (!existing || existing.resetAt < now) {
    uploadLimiter.set(key, { count: 1, resetAt: now + UPLOAD_WINDOW_MS });
    return { allowed: true, remaining: UPLOAD_LIMIT - 1, resetMs: UPLOAD_WINDOW_MS };
  }

  if (existing.count >= UPLOAD_LIMIT) {
    return { allowed: false, remaining: 0, resetMs: existing.resetAt - now };
  }

  const updated = { count: existing.count + 1, resetAt: existing.resetAt };
  uploadLimiter.set(key, updated);
  return { allowed: true, remaining: UPLOAD_LIMIT - updated.count, resetMs: updated.resetAt - now };
}

export function consumeJobAttempt(key: string) {
  const now = Date.now();
  const existing = jobLimiter.get(key);

  if (!existing || existing.resetAt < now) {
    jobLimiter.set(key, { count: 1, resetAt: now + JOB_WINDOW_MS });
    return { allowed: true, remaining: JOB_LIMIT - 1, resetMs: JOB_WINDOW_MS };
  }

  if (existing.count >= JOB_LIMIT) {
    return { allowed: false, remaining: 0, resetMs: existing.resetAt - now };
  }

  const updated = { count: existing.count + 1, resetAt: existing.resetAt };
  jobLimiter.set(key, updated);
  return { allowed: true, remaining: JOB_LIMIT - updated.count, resetMs: updated.resetAt - now };
}
