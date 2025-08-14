import Redis from 'ioredis';
export const redis = process.env.REDIS_URL 
  ? new Redis(process.env.REDIS_URL, { retryStrategy: (t) => Math.min(t * 50, 2000) })
  : new Redis({
      host: process.env.REDIS_HOST || 'localhost',
      port: parseInt(process.env.REDIS_PORT || '6379'),
      password: process.env.REDIS_PASSWORD,
      retryStrategy: (t) => Math.min(t * 50, 2000),
    });
redis.on('error', (e) => console.error('Redis:', e.message));
