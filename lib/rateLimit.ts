/**
 * NEW FILE — In-memory rate limiter
 * Simple sliding-window counter per IP.
 * For production, replace with Redis (e.g. @upstash/ratelimit).
 */
import { AppError } from "./errors";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// Global store — survives across requests in the same Node.js process
const store = new Map<string, RateLimitEntry>();

// Clean up expired entries every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt < now) store.delete(key);
    }
  }, 5 * 60 * 1000);
}

/**
 * @param key      Identifier (e.g. IP address or userId)
 * @param limit    Max requests allowed in the window
 * @param windowMs Window duration in milliseconds
 */
export function checkRateLimit(
  key: string,
  limit = 60,
  windowMs = 60_000
): void {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || entry.resetAt < now) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  entry.count += 1;
  if (entry.count > limit) {
    throw AppError.rateLimited();
  }
}

/**
 * Extract a best-effort client identifier from a Request.
 * Uses x-forwarded-for → x-real-ip → "unknown".
 */
export function getClientId(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "unknown";
}
