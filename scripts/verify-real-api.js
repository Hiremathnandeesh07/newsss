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
        console.log('Testing /api/news/clusters (Real Data)...');
        const res = await makeRequest('/api/news/clusters');
        console.log(`Status: ${res.statusCode}`);

        if (res.statusCode === 200) {
            const body = JSON.parse(res.data);
            console.log(`Fetched ${body.count} clusters.`);
            if (body.count > 0) {
                console.log('First Cluster Topic:', body.clusters[0].topic);
                console.log('First Article Source:', body.clusters[0].sources[0].source);
                console.log('PASS: Real data fetched.');
            } else {
                console.warn('WARN: No clusters returned (might be empty news day or filter issue).');
            }
        } else {
            console.error('FAIL: API returned error.');
            console.error(res.data);
        }
    } catch (error) {
        console.error('Test failed:', error.message);
    }
};

run();
