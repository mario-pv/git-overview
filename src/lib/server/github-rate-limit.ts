// Shared in-memory GitHub API rate-limit state to avoid burning quota once low or exhausted.

let rateLimitedUntilMs = 0;
let lastRemaining: number | null = null;

export function updateRateLimitFromHeaders(headers: Headers, status?: number): void {
  const remainingRaw = headers.get('x-ratelimit-remaining');
  const resetRaw = headers.get('x-ratelimit-reset');

  if (remainingRaw !== null) {
    const parsed = parseInt(remainingRaw, 10);
    if (!isNaN(parsed)) {
      lastRemaining = parsed;
    }
  }

  if (status === 403 || status === 429 || lastRemaining === 0) {
    const resetSec = resetRaw ? parseInt(resetRaw, 10) : NaN;
    const resetMs = !isNaN(resetSec) ? resetSec * 1000 : Date.now() + 5 * 60 * 1000;
    if (resetMs > rateLimitedUntilMs) {
      rateLimitedUntilMs = resetMs;
    }
  }
}

export function isGitHubRateLimited(): boolean {
  if (rateLimitedUntilMs === 0) return false;
  if (Date.now() >= rateLimitedUntilMs) {
    rateLimitedUntilMs = 0;
    return false;
  }
  return true;
}

export function isLowRateLimitBudget(threshold = 15): boolean {
  return lastRemaining !== null && lastRemaining < threshold;
}

export function getRateLimitResetMinutes(): number | null {
  if (!isGitHubRateLimited()) return null;
  return Math.max(1, Math.ceil((rateLimitedUntilMs - Date.now()) / 60000));
}
