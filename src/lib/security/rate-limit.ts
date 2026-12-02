import { headers } from 'next/headers';

interface RateBucket {
    timestamps: number[];
}

const buckets = new Map<string, RateBucket>();
const MAX_BUCKETS = 2000;

/**
 * In-memory sliding-window rate limiter for serverless/edge routes and Server Actions.
 */
export function checkRateLimit(
    scope: string,
    identifier: string,
    maxRequests: number,
    windowMs: number
): { allowed: boolean; remaining: number; retryAfterSec: number } {
    const now = Date.now();
    const key = `${scope}:${identifier}`;

    if (buckets.size > MAX_BUCKETS) {
        // Evict stale entries to prevent unbounded memory growth
        for (const [k, b] of buckets.entries()) {
            const recent = b.timestamps.filter((ts) => now - ts < windowMs);
            if (recent.length === 0) buckets.delete(k);
        }
    }

    const bucket = buckets.get(key) || { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < windowMs);

    if (bucket.timestamps.length >= maxRequests) {
        const oldest = bucket.timestamps[0];
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        buckets.set(key, bucket);
        return { allowed: false, remaining: 0, retryAfterSec };
    }

    bucket.timestamps.push(now);
    buckets.set(key, bucket);
    return {
        allowed: true,
        remaining: Math.max(0, maxRequests - bucket.timestamps.length),
        retryAfterSec: 0,
    };
}

/**
 * Safely extract caller IP from Next.js request headers inside Server Actions.
 */
export function getCallerIdentifier(): string {
    try {
        const hdrs = headers();
        const forwarded = hdrs.get('x-forwarded-for');
        if (forwarded) {
            return forwarded.split(',')[0].trim();
        }
        return hdrs.get('x-real-ip') || 'anon-client';
    } catch {
        return 'anon-client';
    }
}
