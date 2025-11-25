import { spawn } from 'child_process';
import http from 'http';

const startServer = () => {
    const server = spawn('npm', ['start'], { stdio: 'inherit', shell: true });
    return server;
};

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
    console.log('Starting server...');
    const server = startServer();

    // Wait for server to start
    await new Promise((resolve) => setTimeout(resolve, 3000));

    try {
        console.log('Testing /...');
        const resRoot = await makeRequest('/');
        console.log(`Root Status: ${resRoot.statusCode}`);
        console.log(`Root Body: ${resRoot.data}`);

        console.log('Testing /api/news/clusters...');
        const res1 = await makeRequest('/api/news/clusters');
        console.log(`Status: ${res1.statusCode}`);
        console.log(`Body: ${res1.data}`);

        if (res1.statusCode === 200) {
            const body = JSON.parse(res1.data);
            if (body.clusters && body.clusters.length > 0) {
                console.log('Testing /api/news/clusters/0...');
                const res2 = await makeRequest('/api/news/clusters/0');
                console.log(`Status: ${res2.statusCode}`);
                console.log(`Body: ${res2.data.substring(0, 200)}...`);
            }
        }

    } catch (error) {
        console.error('Test failed:', error.message);
    } finally {
        console.log('Stopping server...');
        server.kill();
        process.exit(0);
    }
};

run();
