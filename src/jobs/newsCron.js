import cron from 'node-cron';
import { fetchNews } from '../services/newsService.js';

const startNewsJob = () => {
    console.log('Starting News Cron Job...');

    // Run every 30 minutes
    cron.schedule('*/30 * * * *', async () => {
        console.log('Running scheduled news fetch...');
        const categories = ['general', 'politics', 'technology', 'business', 'sports'];

        for (const category of categories) {
            try {
                console.log(`Fetching ${category}...`);
                await fetchNews('semantic', category);
            } catch (error) {
                console.error(`Cron failed for ${category}:`, error.message);
            }
        }
        console.log('Scheduled news fetch complete.');
    });
};

export default startNewsJob;
