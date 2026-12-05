import { describe, it, expect } from 'vitest';
import {
  parseSeenCookie,
  shouldCountView,
  updateSeenCookie,
} from '@/lib/server/cache/deduplication';

describe('View Deduplication', () => {
  it('handles empty or invalid cookies gracefully', () => {
    expect(parseSeenCookie(undefined)).toEqual([]);
    expect(parseSeenCookie('invalid-base64')).toEqual([]);
  });

  it('updates seen cookie and detects duplicates within 24h window', () => {
    const username = 'testuser';
    const initialCookie = updateSeenCookie([], username);
    const parsed = parseSeenCookie(initialCookie);

    expect(parsed.length).toBe(1);
    expect(parsed[0].username).toBe(username);

    // Should NOT count view again immediately
    const shouldCount = shouldCountView(parsed, username);
    expect(shouldCount).toBe(false);

    // Should count view for a different user
    const shouldCountOther = shouldCountView(parsed, 'anotheruser');
    expect(shouldCountOther).toBe(true);
  });
});

