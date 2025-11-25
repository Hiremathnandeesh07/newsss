import { Article, initModels } from './src/models/index.js';
import { connectRedis } from './src/config/redis.js';
import * as newsService from './src/services/newsService.js';
import redisClient from './src/config/redis.js';

const run = async () => {
    console.log('Initializing services...');
    await connectRedis();
    await initModels();

    console.log('Fetching news (should trigger persistence)...');
    await newsService.fetchNews('heuristic');

    console.log('Verifying Database Persistence...');
    if (Article) {
        const articleCount = await Article.count();
        console.log(`Articles in DB: ${articleCount}`);
        if (articleCount > 0) {
            console.log('PASS: Articles persisted to DB.');
        } else {
            console.error('FAIL: No articles in DB.');
        }
    } else {
        console.warn('SKIPPING: Database not configured (Article model is null).');
    }

    console.log('Verifying Redis Caching...');
    if (redisClient) {
        if (!redisClient.isOpen) await redisClient.connect();
        const cached = await redisClient.get('clusters:heuristic');
        if (cached) {
            console.log('PASS: Clusters found in Redis.');
        } else {
            console.error('FAIL: Clusters not found in Redis.');
        }
    } else {
        console.warn('SKIPPING: Redis not configured.');
    }

    process.exit(0);
};

run();
