import axios from 'axios';

const BASE_URL = 'http://localhost:5001/api/news/clusters';

async function checkPolitics() {
    const response = await axios.get(BASE_URL, { params: { category: 'nation' } });
    const nationTopics = response.data.clusters.map(c => c.topic);

    console.log('Nation Topics:', nationTopics.slice(0, 3));

    const resGen = await axios.get(BASE_URL, { params: { category: 'general' } });
    const generalTopics = resGen.data.clusters.map(c => c.topic);

    if (nationTopics[0] === generalTopics[0]) {
        console.log('FAIL: Nation is returning General news (fallback).');
    } else {
        console.log('PASS: Nation is different from General.');
    }
}

checkPolitics();
