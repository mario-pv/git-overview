import { NextResponse } from 'next/server';
import { getStorage } from '@/lib/server/cache/storage';
import { isGitHubRateLimited, updateRateLimitFromHeaders } from '@/lib/server/github-rate-limit';

const CACHE_KEY = 'repo:stars:mario-pv/git-overview';
const STALE_KEY = 'repo:stars:stale:mario-pv/git-overview';
const CACHE_TTL_SECONDS = 3600; // 1 hour
const STALE_TTL_SECONDS = 86400; // 24 hours

export async function GET() {
  const storage = getStorage();

  try {
    const cached = await storage.get(CACHE_KEY);
    if (cached !== null) {
      return NextResponse.json({ stars: Number(cached) });
    }
  } catch {
    // Ignore cache miss
  }

  if (isGitHubRateLimited()) {
    const stale = await storage.get(STALE_KEY).catch(() => null);
    return NextResponse.json({ stars: stale !== null ? Number(stale) : null });
  }

  try {
    const token = process.env.GITHUB_TOKEN;
    const headers: HeadersInit = {
      'User-Agent': 'git-overview',
      Accept: 'application/vnd.github.v3+json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };

    const res = await fetch('https://api.github.com/repos/mario-pv/git-overview', { headers });
    updateRateLimitFromHeaders(res.headers, res.status);

    if (res.ok) {
      const data = (await res.json()) as { stargazers_count?: number };
      if (typeof data.stargazers_count === 'number') {
        const val = String(data.stargazers_count);
        await Promise.all([
          storage.set(CACHE_KEY, val, CACHE_TTL_SECONDS),
          storage.set(STALE_KEY, val, STALE_TTL_SECONDS),
        ]).catch(() => {});
        return NextResponse.json({ stars: data.stargazers_count });
      }
    }
  } catch {
    // Ignore network errors
  }

  const stale = await storage.get(STALE_KEY).catch(() => null);
  return NextResponse.json({ stars: stale !== null ? Number(stale) : null });
}
