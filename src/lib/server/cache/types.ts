export interface StorageService {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  incr(key: string): Promise<number>;
  del(key: string): Promise<void>;
  exists(key: string): Promise<boolean>;
}

export interface SeenProfile {
  username: string;
  timestamp: number; // Unix seconds
}

export interface CachedViewCount {
  count: number;
  cachedAt: number; // Unix milliseconds
}

export interface ViewCountResult {
  count: number;
  isStale: boolean;
  source: 'cache' | 'storage' | 'fallback';
}

export interface CookieAccessor {
  get: (name: string) => string | undefined;
  set: (name: string, value: string, options: CookieOptions) => void;
}

export interface CookieOptions {
  path?: string;
  maxAge?: number;
  httpOnly?: boolean;
  sameSite?: 'strict' | 'lax' | 'none';
  secure?: boolean;
}

