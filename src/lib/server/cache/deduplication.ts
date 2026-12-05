import { DEDUP_COOKIE_NAME, DEDUP_WINDOW_MS, MAX_TRACKED_PROFILES } from './constants';
import type { SeenProfile, CookieAccessor } from './types';

export function parseSeenCookie(cookieValue: string | undefined): SeenProfile[] {
  if (!cookieValue) return [];

  try {
    const decoded = Buffer.from(cookieValue, 'base64').toString('utf-8');
    const entries = decoded.split(',').filter(Boolean);

    return entries
      .map((entry) => {
        const [username, timestampStr] = entry.split(':');
        return {
          username: username.toLowerCase(),
          timestamp: parseInt(timestampStr, 10),
        };
      })
      .filter((entry) => !isNaN(entry.timestamp) && entry.username);
  } catch {
    return [];
  }
}

export function shouldCountView(seen: SeenProfile[], username: string): boolean {
  const normalizedUsername = username.toLowerCase();
  const nowSeconds = Math.floor(Date.now() / 1000);

  const existingEntry = seen.find((s) => s.username === normalizedUsername);
  if (!existingEntry) return true;

  const timeSinceViewMs = (nowSeconds - existingEntry.timestamp) * 1000;
  return timeSinceViewMs >= DEDUP_WINDOW_MS;
}

export function updateSeenCookie(seen: SeenProfile[], username: string): string {
  const normalizedUsername = username.toLowerCase();
  const nowSeconds = Math.floor(Date.now() / 1000);

  const filtered = seen.filter((s) => {
    if (s.username === normalizedUsername) return false;
    const ageMs = (nowSeconds - s.timestamp) * 1000;
    return ageMs < DEDUP_WINDOW_MS;
  });

  filtered.unshift({ username: normalizedUsername, timestamp: nowSeconds });
  const limited = filtered.slice(0, MAX_TRACKED_PROFILES);

  const raw = limited.map((s) => `${s.username}:${s.timestamp}`).join(',');
  return Buffer.from(raw, 'utf-8').toString('base64');
}

export function getCookieName(): string {
  return DEDUP_COOKIE_NAME;
}

export function handleDeduplication(
  cookies: CookieAccessor,
  username: string
): { shouldCount: boolean } {
  try {
    const cookieValue = cookies.get(DEDUP_COOKIE_NAME);
    const seen = parseSeenCookie(cookieValue);
    const shouldCount = shouldCountView(seen, username);

    if (shouldCount) {
      try {
        const newCookieValue = updateSeenCookie(seen, username);
        cookies.set(DEDUP_COOKIE_NAME, newCookieValue, {
          path: '/',
          maxAge: 86400, // 24 hours
          httpOnly: true,
          sameSite: 'lax',
        });
      } catch (err) {
        console.error('Failed to set dedup cookie:', err);
      }
    }

    return { shouldCount };
  } catch (err) {
    return { shouldCount: true };
  }
}

