import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/news/clusters';

async function debugSentiment() {
    console.log('Debugging Sentiment Distribution...\n');
    try {
        const response = await axios.get(BASE_URL, { params: { category: 'politics' } });
        const clusters = response.data.clusters;

        // We need to fetch details for a few clusters to see individual articles
        for (const c of clusters.slice(0, 5)) {
            console.log(`\nCluster: ${c.topic}`);
            console.log(`Overall: ${c.sentiment || 'N/A'}`); // Note: simplified list might not have sentiment, need details

            const details = await axios.get(`${BASE_URL}/${c.id}`);
            const articles = details.data.articles;

            articles.forEach(a => {
                console.log(`  - [${a.sentiment?.label}] ${a.title}`);
            });
        }

    } catch (error) {
        console.error('Error:', error.message);
    }
}

debugSentiment();
