import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/news/clusters';

async function checkCoherence() {
    console.log('Checking cluster coherence (thresholds increased)...\n');

    try {
        // Check 'health' or 'entertainment' as they had high density before
        const response = await axios.get(BASE_URL, { params: { category: 'entertainment' } });
        const clusters = response.data.clusters;

        const multiSource = clusters.filter(c => c.count > 1);

        if (multiSource.length === 0) {
            console.log('No multi-source clusters found. Precision is high, but recall might be low.');
        }

        multiSource.forEach(c => {
            console.log(`Cluster: ${c.topic}`);
            c.sources.forEach(s => console.log(`  - [${s.source}] ${s.title}`));
            console.log('---');
        });

    } catch (error) {
        console.error('Error fetching clusters:', error.message);
    }
}

checkCoherence();
