import { clusterNews } from './src/services/newsService.js';

const articles = [
    {
        title: "'Pran jaye par vachan na jaye': PM Modi after hoisting sacred flag at Ayodhya Ram Mandir",
        description: "PM Modi performed the ceremony.",
        source: { name: "Hindustan Times" },
        url: "http://example.com/1"
    },
    {
        title: "Ayodhya Ram temple: PM Modi hoists saffron flag marking completion of construction",
        description: "The temple construction is complete.",
        source: { name: "The Hindu" },
        url: "http://example.com/2"
    }
];

async function verifyFix() {
    console.log('Verifying clustering fix...');

    // Test Semantic Mode
    console.log('\nTesting Semantic Mode:');
    const clusters = await clusterNews(articles, 'semantic');

    if (clusters.length === 1) {
        console.log('PASS: Articles clustered together.');
        console.log(`Cluster Topic: ${clusters[0].topic}`);
        console.log(`Count: ${clusters[0].count}`);
    } else {
        console.log(`FAIL: Articles split into ${clusters.length} clusters.`);
    }
}

verifyFix();
