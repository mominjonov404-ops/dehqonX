type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

/**
 * Oddiy xotiradagi rate limit. Bitta server instansi uchun ishlaydi.
 * Bir nechta instansi bo'lsa, buni Redis yoki bazaga ko'chirish kerak.
 */
export function rateLimit(
  key: string,
  max = Number(process.env.RATE_LIMIT_MAX ?? 120),
  windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000),
): boolean {
  const now = Date.now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (bucket.count >= max) return false;

  bucket.count += 1;
  return true;
}
