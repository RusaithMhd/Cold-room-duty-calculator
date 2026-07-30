// Simple Redis caching layer with in-memory fallback
import { createClient } from 'redis';

type RedisClientType = ReturnType<typeof createClient>;

let redisClient: RedisClientType | null = null;
const memoryCache = new Map<string, { value: any; expiresAt: number }>();

if (process.env.REDIS_URL || process.env.REDIS_HOST) {
  try {
    const url = process.env.REDIS_URL || `redis://${process.env.REDIS_HOST}:${process.env.REDIS_PORT || 6379}`;
    redisClient = createClient({ url });
    redisClient.on('error', (err) => console.error('Redis Client Error', err));
    redisClient.connect().then(() => {
      console.log('Successfully connected to Redis cache');
    }).catch(err => {
      console.error('Failed to connect to Redis, falling back to in-memory cache:', err);
      redisClient = null;
    });
  } catch (e) {
    console.error('Redis initialization failed, using in-memory cache fallback:', e);
    redisClient = null;
  }
}

export const redisCache = {
  get: async <T>(key: string): Promise<T | null> => {
    try {
      if (redisClient && redisClient.isOpen) {
        const val = await redisClient.get(key);
        return val ? JSON.parse(val) : null;
      }
    } catch (e) {
      console.warn('Redis GET failed, using in-memory cache:', e);
    }
    
    // In-memory fallback
    const item = memoryCache.get(key);
    if (!item) return null;
    if (Date.now() > item.expiresAt) {
      memoryCache.delete(key);
      return null;
    }
    return item.value as T;
  },

  set: async <T>(key: string, value: T, ttlSeconds: number = 3600): Promise<void> => {
    try {
      if (redisClient && redisClient.isOpen) {
        await redisClient.set(key, JSON.stringify(value), {
          EX: ttlSeconds
        });
        return;
      }
    } catch (e) {
      console.warn('Redis SET failed, using in-memory cache:', e);
    }

    // In-memory fallback
    memoryCache.set(key, {
      value,
      expiresAt: Date.now() + ttlSeconds * 1000
    });
  },

  delete: async (key: string): Promise<void> => {
    try {
      if (redisClient && redisClient.isOpen) {
        await redisClient.del(key);
        return;
      }
    } catch (e) {
      console.warn('Redis DEL failed, using in-memory cache:', e);
    }
    memoryCache.delete(key);
  },

  clear: async (): Promise<void> => {
    try {
      if (redisClient && redisClient.isOpen) {
        await redisClient.flushAll();
        return;
      }
    } catch (e) {
      console.warn('Redis FLUSH failed, using in-memory cache:', e);
    }
    memoryCache.clear();
  }
};
