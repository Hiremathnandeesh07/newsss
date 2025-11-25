import 'dotenv/config';
import { initModels } from '../src/models/index.js';
import { fetchNews } from '../src/services/newsService.js';
import sequelize from '../src/config/database.js';

const seed = async () => {
    console.log('Initializing DB...');
    await initModels();

    const categories = ['general', 'politics', 'technology'];

    for (const category of categories) {
        console.log(`Fetching and storing news for category: ${category}...`);
        try {
            // This function now persists to DB automatically since we enabled the models
            const clusters = await fetchNews('semantic', category);
            console.log(`Successfully stored ${clusters.length} clusters for ${category}.`);
        } catch (error) {
            console.error(`Failed to fetch ${category}:`, error.message);
        }
    }

    console.log('Seeding complete. Closing connection.');
    await sequelize.close();
};

seed();
