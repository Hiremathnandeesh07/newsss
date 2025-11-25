import * as newsService from '../services/newsService.js';

export const getClusters = async (req, res) => {
    console.log('Controller: getClusters called');
    try {
        const category = req.query.category || 'general';

        // Use DB if available, otherwise fallback to fetch (e.g. if DB is empty)
        let clusters = await newsService.getClustersFromDB(category);

        if (clusters.length === 0) {
            console.log('DB empty or no clusters found, fetching live...');
            const mode = req.query.mode || 'semantic';
            clusters = await newsService.fetchNews(mode, category);
        }

        // Return a simplified list for the main view
        const simplifiedClusters = clusters.map((c) => ({
            id: c.id,
            topic: c.topic,
            count: c.count,
            image: c.image,
            date: c.date,
            sentiment: c.sentiment, // Added sentiment to list view
            sources: c.articles.slice(0, 3).map((a) => ({
                source: a.source_name || a.source?.name, // Handle DB vs API format
                title: a.title,
            })),
        }));
        res.json({ count: clusters.length, clusters: simplifiedClusters });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to fetch news clusters' });
    }
};

export const getClusterDetails = async (req, res) => {
    try {
        const cluster = await newsService.getClusterById(req.params.id);
        if (!cluster) {
            return res.status(404).json({ error: 'Cluster not found' });
        }
        res.json(cluster);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to get cluster details' });
    }
};
