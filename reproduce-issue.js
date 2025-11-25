import http from 'http';

const makeRequest = (path) => {
    return new Promise((resolve, reject) => {
        http.get(`http://localhost:5001${path}`, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => resolve({ statusCode: res.statusCode, data }));
        }).on('error', reject);
    });
};

const run = async () => {
    try {
        console.log('Fetching General...');
        const resGen = await makeRequest('/api/news/clusters?category=general');
        const bodyGen = JSON.parse(resGen.data);
        const topicGen = bodyGen.clusters[0]?.topic;
        console.log('General Topic:', topicGen);

        console.log('Fetching Sports...');
        const resSports = await makeRequest('/api/news/clusters?category=sports');
        const bodySports = JSON.parse(resSports.data);
        const topicSports = bodySports.clusters[0]?.topic;
        console.log('Sports Topic:', topicSports);

        if (topicGen === topicSports) {
            console.error('FAIL: Topics are identical. Category filter might be broken.');
        } else {
            console.log('PASS: Topics are different.');
        }

    } catch (error) {
        console.error('Test failed:', error.message);
    }
};

run();
