import 'dotenv/config';



import express from 'express';
import cors from 'cors';
import newsRoutes from './routes/newsRoutes.js';
import { connectRedis } from './config/redis.js';
import { initModels } from './models/index.js';

const app = express();
const PORT = 5001; // Port 5000 is taken by AirPlay on macOS

app.use(cors());
app.use(express.json());

import startNewsJob from './jobs/newsCron.js';

// Initialize services
(async () => {
    await connectRedis();
    await initModels();
    startNewsJob();
})();

// Routes
app.use('/api/news', newsRoutes);

// Health check
app.get('/', (req, res) => {
    res.send('Consensus News API is running');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

