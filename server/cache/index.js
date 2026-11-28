const Redis = require('ioredis');

let redis = null;
const memoryCache = new Map();

try {
  if (process.env.REDIS_URL) {
    redis = new Redis(process.env.REDIS_URL, { maxRetriesPerRequest: 2, retryStrategy: (times) => (times > 3 ? null : Math.min(times * 200, 2000)), connectTimeout: 5000 });
    redis.on('error', (error) => { console.warn('Redis connection error; using memory cache:', error.message); redis = null; });
    redis.on('connect', () => console.log('Connected to Redis'));
  }
} catch { console.warn('Redis unavailable; using memory cache'); }

const DEFAULT_POLICY = { ttlSeconds: Number(process.env.CACHE_TTL_SECONDS) || 600, staleSeconds: 3600 };

async function readEnvelope(key) {
  try {
    if (redis) { const raw = await redis.get(key); if (raw) return JSON.parse(raw); }
  } catch { /* memory cache remains usable */ }
  return memoryCache.get(key) || null;
}

async function writeEnvelope(key, data, policy = DEFAULT_POLICY) {
  const now = Date.now();
  const envelope = { data, fetchedAt: now, expiresAt: now + policy.ttlSeconds * 1000, staleUntil: now + (policy.ttlSeconds + policy.staleSeconds) * 1000 };
  memoryCache.set(key, envelope);
  if (memoryCache.size > 500) memoryCache.delete(memoryCache.keys().next().value);
  try { if (redis) await redis.set(key, JSON.stringify(envelope), 'EX', policy.ttlSeconds + policy.staleSeconds); } catch { /* local cache is enough */ }
  return envelope;
}

function decorate(data, envelope, state) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return data;
  return { ...data, metadata: { ...(data.metadata || {}), fetchedAt: envelope.fetchedAt, expiresAt: envelope.expiresAt, cached: state !== 'new', stale: state === 'stale' } };
}

async function getOrLoad(key, policy, loader) {
  const now = Date.now();
  const envelope = await readEnvelope(key);
  if (envelope && now < envelope.expiresAt) return decorate(envelope.data, envelope, 'fresh');
  if (envelope && now < envelope.staleUntil) {
    Promise.resolve(loader()).then((data) => writeEnvelope(key, data, policy)).catch(() => {});
    return decorate(envelope.data, envelope, 'stale');
  }
  try {
    const data = await loader();
    return decorate(data, await writeEnvelope(key, data, policy), 'new');
  } catch (error) {
    if (envelope) return decorate(envelope.data, envelope, 'stale');
    throw error;
  }
}

async function get(key) { const envelope = await readEnvelope(key); return envelope && Date.now() < envelope.expiresAt ? envelope.data : null; }
async function set(key, value) { await writeEnvelope(key, value, DEFAULT_POLICY); }

module.exports = { get, set, getOrLoad, readEnvelope };
