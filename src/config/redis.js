import { createClient } from 'redis';

const redisUrl = process.env.REDIS_URL;

let redisClient;

if (redisUrl) {
    redisClient = createClient({ url: redisUrl });
    redisClient.on('error', (err) => console.error('Redis Client Error', err));
} else {
    console.warn('REDIS_URL not set. Caching will be disabled.');
}

export const connectRedis = async () => {
    if (redisClient) {
        await redisClient.connect();
        console.log('Redis connected.');
    }
};

export default redisClient;
