import { createClient, type RedisClientType } from 'redis';
import type { StorageService } from './types';

class MemoryStorage implements StorageService {
  private store = new Map<string, { value: string; expiresAt?: number }>();

  async get(key: string): Promise<string | null> {
    const item = this.store.get(key);
    if (!item) return null;
    if (item.expiresAt && Date.now() > item.expiresAt) {
      this.store.delete(key);
      return null;
    }
    return item.value;
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const expiresAt = ttlSeconds ? Date.now() + ttlSeconds * 1000 : undefined;
    this.store.set(key, { value, expiresAt });
  }

  async incr(key: string): Promise<number> {
    const item = await this.get(key);
    const num = item ? parseInt(item, 10) : 0;
    const next = isNaN(num) ? 1 : num + 1;
    await this.set(key, next.toString());
    return next;
  }

  async del(key: string): Promise<void> {
    this.store.delete(key);
  }

  async exists(key: string): Promise<boolean> {
    return (await this.get(key)) !== null;
  }
}

class RedisStorage implements StorageService {
  private client: RedisClientType | null = null;
  private connecting = false;
  private lastFailureTime = 0;
  private readonly FAILURE_COOLDOWN_MS = 30000; // 30s cooldown after connection failure
  private fallback = new MemoryStorage();

  constructor(private url: string) {}

  private async getClient(): Promise<RedisClientType | null> {
    if (this.client?.isOpen) return this.client;
    if (this.connecting) return null;
    if (Date.now() - this.lastFailureTime < this.FAILURE_COOLDOWN_MS) {
      return null;
    }

    try {
      this.connecting = true;
      const client = createClient({
        url: this.url,
        socket: {
          reconnectStrategy: () => false, // fail-fast, fallback handles it
          connectTimeout: 1000,
        },
      }) as RedisClientType;

      client.on('error', (err) => {
        // Suppress repeated connection logs
        if (process.env.NODE_ENV !== 'production' && Date.now() - this.lastFailureTime > this.FAILURE_COOLDOWN_MS) {
          console.warn('[Redis] Connection warning:', err.message);
        }
      });

      await client.connect();
      this.client = client;
      this.connecting = false;
      return this.client;
    } catch {
      this.lastFailureTime = Date.now();
      this.connecting = false;
      return null;
    }
  }

  async get(key: string): Promise<string | null> {
    const client = await this.getClient();
    if (!client) return this.fallback.get(key);
    try {
      return await client.get(key);
    } catch {
      return this.fallback.get(key);
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const client = await this.getClient();
    if (!client) return this.fallback.set(key, value, ttlSeconds);
    try {
      if (ttlSeconds) {
        await client.setEx(key, ttlSeconds, value);
      } else {
        await client.set(key, value);
      }
    } catch {
      await this.fallback.set(key, value, ttlSeconds);
    }
  }

  async incr(key: string): Promise<number> {
    const client = await this.getClient();
    if (!client) return this.fallback.incr(key);
    try {
      return await client.incr(key);
    } catch {
      return this.fallback.incr(key);
    }
  }

  async del(key: string): Promise<void> {
    const client = await this.getClient();
    if (!client) return this.fallback.del(key);
    try {
      await client.del(key);
    } catch {
      await this.fallback.del(key);
    }
  }

  async exists(key: string): Promise<boolean> {
    const client = await this.getClient();
    if (!client) return this.fallback.exists(key);
    try {
      const res = await client.exists(key);
      return res > 0;
    } catch {
      return this.fallback.exists(key);
    }
  }
}

let storageInstance: StorageService | null = null;

export function getStorage(): StorageService {
  if (storageInstance) return storageInstance;

  const redisUrl = process.env.REDIS_URL;
  if (redisUrl) {
    storageInstance = new RedisStorage(redisUrl);
  } else {
    storageInstance = new MemoryStorage();
  }
  return storageInstance;
}

export { MemoryStorage, RedisStorage };
