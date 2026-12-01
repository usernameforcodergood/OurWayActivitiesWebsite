/**
 * Best-effort in-memory rate limit (per serverless instance). The database's
 * duplicate checks are the real guard; this only slows down floods.
 * For stronger protection add host firewall rules or an Upstash limiter.
 */
const buckets = new Map<string, number[]>();

export function rateLimited(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter((t) => now - t < windowMs);
  recent.push(now);
  buckets.set(key, recent);
  if (buckets.size > 5000) buckets.clear();
  return recent.length > max;
}

/** Netlify's own header first (set by its edge, cannot be spoofed by the client). */
export function clientIp(request: Request): string {
  return clientIpFromHeaders(request.headers);
}

/** Same, for server actions, which get headers() rather than a Request. */
export function clientIpFromHeaders(headers: Headers): string {
  return (
    headers.get("x-nf-client-connection-ip")?.trim() ||
    headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown"
  );
}
