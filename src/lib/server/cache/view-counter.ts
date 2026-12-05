import {
  DEV_PROFILE_VIEWS,
  DEV_GLOBAL_VIEWS,
  GLOBAL_VIEW_KEY,
  FALLBACK_VIEW_COUNT,
  CACHE_KEY_PREFIX,
  CACHE_TTL_SECONDS,
} from './constants';
import type { ViewCountResult, CookieAccessor } from './types';
import {
  handleDeduplication,
  getCookieName,
  parseSeenCookie,
  shouldCountView,
} from './deduplication';
import { getStorage } from './storage';

function buildCacheKey(username: string): string {
  return `${CACHE_KEY_PREFIX}${username.toLowerCase()}`;
}

export async function getViewCount(key: string): Promise<ViewCountResult> {
  const storage = getStorage();
  try {
    const val = await storage.get(key);
    if (val !== null) {
      const count = parseInt(val, 10);
      return {
        count: isNaN(count) ? 0 : count,
        isStale: false,
        source: 'storage',
      };
    }
  } catch (error) {
    console.error('Failed to read from storage:', error);
  }

  return {
    count: FALLBACK_VIEW_COUNT,
    isStale: false,
    source: 'fallback',
  };
}

export async function getProfileViews(options: {
  username: string;
  cookies: Pick<CookieAccessor, 'get'>;
}): Promise<number> {
  const { username, cookies } = options;
  const key = buildCacheKey(username);
  const result = await getViewCount(key);

  let optimistic = 0;
  try {
    const seen = parseSeenCookie(cookies.get(getCookieName()));
    if (shouldCountView(seen, username)) {
      optimistic = 1;
    }
  } catch {
    // Cookie parse failure: fallback to persisted count
  }

  return (result.count || 0) + optimistic;
}

export async function recordProfileView(options: {
  username: string;
  cookies: CookieAccessor;
}): Promise<void> {
  const { username, cookies } = options;

  try {
    const { shouldCount } = handleDeduplication(cookies, username);
    if (!shouldCount) return;

    const storage = getStorage();
    const key = buildCacheKey(username);

    await storage.incr(key);
    await storage.incr(GLOBAL_VIEW_KEY);
  } catch (error) {
    console.error('recordProfileView failed:', error);
  }
}

export async function getGlobalViewCount(): Promise<ViewCountResult> {
  return getViewCount(GLOBAL_VIEW_KEY);
}

