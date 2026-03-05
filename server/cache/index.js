const Redis = require('ioredis');

let redis = null;
const memoryCache = new Map();

// Try connecting to Redis; fall back to in-memory cache
try {
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL, {
      maxRetriesPerRequest: 2,
      retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 2000)),
      connectTimeout: 5000,
    });
    redis.on('error', (err) => {
      console.warn('Redis connection error, falling back to memory cache:', err.message);
      redis = null;
    });
    redis.on('connect', () => {
      console.log('✅ Connected to Redis');
    });
  }
} catch {
  console.warn('Redis unavailable, using in-memory cache');
}

const CACHE_TTL = 600; // 10 minutes in seconds

async function get(key) {
  try {
    if (redis) {
      const data = await redis.get(key);
      return data ? JSON.parse(data) : null;
    }
    const entry = memoryCache.get(key);
    if (entry && Date.now() - entry.ts < CACHE_TTL * 1000) {
      return entry.data;
    }
    if (entry) memoryCache.delete(key);
    return null;
  } catch {
    return null;
  }
}

async function set(key, value) {
  try {
    if (redis) {
      await redis.set(key, JSON.stringify(value), 'EX', CACHE_TTL);
    } else {
      memoryCache.set(key, { data: value, ts: Date.now() });
      // Prevent memory leak — cap at 500 entries
      if (memoryCache.size > 500) {
        const firstKey = memoryCache.keys().next().value;
        memoryCache.delete(firstKey);
      }
    }
  } catch {
    // silently fail
  }
}

module.exports = { get, set };
