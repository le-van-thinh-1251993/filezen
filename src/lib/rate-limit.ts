import { LRUCache } from "lru-cache";
import { getRedisClient } from "./queue";

// Increased limits for better UX during testing
const LOGIN_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const LOGIN_LIMIT = 10; // Increased from 5 to 10 attempts per 10 minutes

const UPLOAD_WINDOW_MS = 1 * 60 * 1000; // 1 minute
const UPLOAD_LIMIT = 20; // 20 files per minute

const JOB_WINDOW_MS = 1 * 60 * 1000; // 1 minute
const JOB_LIMIT = 60; // 60 jobs per minute

// Fallback in-memory limiters (dùng khi Redis lỗi)
const loginLimiter = new LRUCache<string, { count: number; resetAt: number }>({ max: 5000 });
const uploadLimiter = new LRUCache<string, { count: number; resetAt: number }>({ max: 10000 });
const jobLimiter = new LRUCache<string, { count: number; resetAt: number }>({ max: 10000 });

type LimitResult = { allowed: boolean; remaining: number; resetMs: number };

async function consumeWithRedis(key: string, limit: number, windowMs: number): Promise<LimitResult> {
  const client = await getRedisClient();
  const count = await client.incr(key);
  if (count === 1) {
    await client.pExpire(key, windowMs);
  }
  // Use pTTL (uppercase) for Upstash Redis compatibility
  const ttl = await client.pTTL(key);
  const resetMs = (typeof ttl === 'number' && ttl > 0) ? ttl : windowMs;
  if (count > limit) {
    return { allowed: false, remaining: 0, resetMs };
  }
  return { allowed: true, remaining: Math.max(0, limit - count), resetMs };
}

function consumeWithMemory(
  cache: LRUCache<string, { count: number; resetAt: number }>,
  key: string,
  limit: number,
  windowMs: number
): LimitResult {
  const now = Date.now();
  const existing = cache.get(key);

  if (!existing || existing.resetAt < now) {
    cache.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: limit - 1, resetMs: windowMs };
  }

  if (existing.count >= limit) {
    return { allowed: false, remaining: 0, resetMs: existing.resetAt - now };
  }

  const updated = { count: existing.count + 1, resetAt: existing.resetAt };
  cache.set(key, updated);
  return { allowed: true, remaining: limit - updated.count, resetMs: updated.resetAt - now };
}

async function consume(key: string, limit: number, windowMs: number, cache: typeof loginLimiter): Promise<LimitResult> {
  try {
    return await consumeWithRedis(key, limit, windowMs);
  } catch (err) {
    console.error("Redis rate limit error, falling back to memory", err);
    return consumeWithMemory(cache, key, limit, windowMs);
  }
}

export async function consumeLoginAttempt(key: string) {
  return consume(key, LOGIN_LIMIT, LOGIN_WINDOW_MS, loginLimiter);
}

export async function consumeUploadAttempt(key: string) {
  return consume(key, UPLOAD_LIMIT, UPLOAD_WINDOW_MS, uploadLimiter);
}

export async function consumeJobAttempt(key: string) {
  return consume(key, JOB_LIMIT, JOB_WINDOW_MS, jobLimiter);
}
