import axios from 'axios';
import stringSimilarity from 'string-similarity';
import * as nlpService from './nlpService.js';
import { Article, Cluster, ClusterItem } from '../models/index.js';
import redisClient from '../config/redis.js';

// In-memory cache fallback
let cachedClusters = [];
let cachedCategory = 'general';
let lastFetchTime = 0;
const CACHE_DURATION = 15 * 60 * 1000;

export const fetchNews = async (mode = 'heuristic', category = 'general') => {
    // Check Redis cache first
    if (redisClient) {
        try {
            const cached = await redisClient.get(`clusters:${mode}:${category}`);
            if (cached) {
                // console.log('Returning cached clusters from Redis');
                return JSON.parse(cached);
            }
        } catch (err) {
            console.error('Redis get error:', err);
        }
    }

    // Fallback to in-memory cache if Redis fails or not set
    if (!redisClient &&
        Date.now() - lastFetchTime < CACHE_DURATION &&
        cachedClusters.length > 0 &&
        cachedCategory === category) {
        return cachedClusters;
    }

    try {
        const apiKey = process.env.NEWS_API_KEY;
        let articles = [];

        if (!apiKey || apiKey === 'your_api_key_here') {
            console.warn('Using mock data for category:', category);
            articles = [
                {
                    source: { name: 'TechCrunch' },
                    title: 'AI is taking over the world',
                    description: 'Artificial Intelligence is growing rapidly.',
                    url: 'http://example.com/1',
                    image: 'https://via.placeholder.com/150',
                    publishedAt: new Date().toISOString(),
                },
                {
                    source: { name: 'Wired' },
                    title: 'AI is taking over the world',
                    description: 'AI dominance is near.',
                    url: 'http://example.com/2',
                    image: 'https://via.placeholder.com/150',
                    publishedAt: new Date().toISOString(),
                },
                {
                    source: { name: 'The Verge' },
                    title: 'New iPhone Released',
                    description: 'Apple released the new iPhone today.',
                    url: 'http://example.com/3',
                    image: 'https://via.placeholder.com/150',
                    publishedAt: new Date().toISOString(),
                }
            ];
        } else {
            // GNews API
            const response = await axios.get('https://gnews.io/api/v4/top-headlines', {
                params: {
                    lang: 'en',
                    country: process.env.NEWS_COUNTRY || 'us',
                    category: category === 'politics' ? 'nation' : category, // Map politics to nation
                    max: process.env.PAGE_SIZE || 10,
                    token: apiKey,
                },
            });

            // Map GNews format to internal format
            articles = response.data.articles.map(article => ({
                source: { name: article.source.name, url: article.source.url },
                title: article.title,
                description: article.description,
                content: article.content,
                url: article.url,
                urlToImage: article.image, // Map 'image' to 'urlToImage' for compatibility
                publishedAt: article.publishedAt,
            })).filter(
                (article) => article.title && article.description
            );
        }

        // Process articles (Sentiment & Credibility)
        for (const article of articles) {
            // Heuristic Credibility Score
            let credibility = 50; // Default
            const sourceName = article.source.name.toLowerCase();

            // High Credibility (Global & Indian)
            if (['reuters', 'associated press', 'bloomberg', 'bbc news', 'the hindu', 'indian express', 'live mint', 'business standard'].includes(sourceName)) {
                credibility = 90;
            }
            // Medium-High Credibility (Tech & Major Dailies)
            else if (['techcrunch', 'wired', 'the verge', 'arstechnica', 'times of india', 'hindustan times', 'ndtv', 'india today'].includes(sourceName)) {
                credibility = 80;
            }
            // Medium Credibility (Opinionated / Sensational)
            else if (['cnn', 'fox news', 'msnbc', 'republic world', 'zee news'].includes(sourceName)) {
                credibility = 60;
            }

            // Sentiment Analysis
            let sentimentScore = 0;
            let sentimentLabel = 'NEUTRAL';
            if (mode === 'semantic') {
                const sentiment = await nlpService.analyzeSentiment(article.title);
                if (sentiment) {
                    sentimentScore = sentiment.score;
                    sentimentLabel = sentiment.label;
                }
            }

            // Attach to article object for immediate use
            article.credibility = credibility;
            article.sentiment = { score: sentimentScore, label: sentimentLabel };

            // Persist to DB if available
            if (Article) {
                await Article.findOrCreate({
                    where: { url: article.url },
                    defaults: {
                        source_name: article.source.name,
                        title: article.title,
                        description: article.description,
                        published_at: article.publishedAt,
                        credibility_score: credibility,
                        sentiment_score: sentimentScore,
                        sentiment_label: sentimentLabel,
                    }
                });
            }
        }

        const clusters = await clusterNews(articles, mode);

        // Persist Clusters and Associations
        if (Cluster && ClusterItem && Article) {
            for (const c of clusters) {
                const [clusterRecord] = await Cluster.findOrCreate({
                    where: { topic: c.topic }, // Assuming topic is unique enough for now, or use hash
                    defaults: {
                        generalSummary: c.generalSummary,
                        sentiment: c.sentiment,
                        date: c.date,
                        image: c.image,
                        embedding: c.embedding,
                    }
                });

                // Link Articles to Cluster
                for (const a of c.articles) {
                    const articleRecord = await Article.findOne({ where: { url: a.url } });
                    if (articleRecord) {
                        await clusterRecord.addArticle(articleRecord);
                    }
                }
            }
        }

        // Cache result
        if (redisClient) {
            await redisClient.set(`clusters:${mode}:${category}`, JSON.stringify(clusters), { EX: 900 }); // 15 mins
        }
        cachedClusters = clusters;
        cachedCategory = category;
        lastFetchTime = Date.now();

        return clusters;
    } catch (error) {
        console.error('Error fetching news:', error.message);
        throw error;
    }
};

export const clusterNews = async (articles, mode = 'heuristic') => {
    console.log(`Clustering ${articles.length} articles with mode ${mode}`);
    const clusters = [];
    const threshold = mode === 'semantic' ? 0.60 : 0.38;

    if (mode === 'semantic') {
        await nlpService.initialize();
    }

    for (const article of articles) {
        let added = false;
        let articleEmbedding = null;

        if (mode === 'semantic') {
            articleEmbedding = await nlpService.getEmbedding(article.title + ' ' + (article.description || ''));
        }

        for (const cluster of clusters) {
            let sim = 0;
            if (mode === 'semantic') {
                sim = nlpService.computeSimilarity(articleEmbedding, cluster.embedding);
            } else {
                sim = stringSimilarity.compareTwoStrings(article.title, cluster.articles[0].title);
            }

            if (sim >= threshold) {
                cluster.articles.push(article);
                added = true;
                break;
            }
        }

        if (!added) {
            clusters.push({
                id: clusters.length,
                topic: article.title,
                articles: [article],
                embedding: articleEmbedding,
                generalSummary: '',
                extras: [],
            });
        }
    }

    for (const cluster of clusters) {
        cluster.count = cluster.articles.length;

        // Select best image (first one available)
        const articleWithImage = cluster.articles.find(a => a.urlToImage);
        cluster.image = articleWithImage ? articleWithImage.urlToImage : null;

        // Select latest date
        const dates = cluster.articles
            .map(a => new Date(a.publishedAt).getTime())
            .filter(t => !isNaN(t));

        if (dates.length > 0) {
            const latestDate = new Date(Math.max(...dates));
            cluster.date = latestDate.toISOString();
        } else {
            cluster.date = new Date().toISOString(); // Fallback to now
        }

        if (mode === 'semantic') {
            const summary = await nlpService.generateSummary(cluster.articles.map(a => a.description || a.title));
            cluster.generalSummary = summary || naiveSummarize(cluster);

            // Aggregate sentiment
            const sentimentValues = cluster.articles.map(a => {
                if (!a.sentiment) return 0;
                if (a.sentiment.label === 'POSITIVE') return 1;
                if (a.sentiment.label === 'NEGATIVE') return -1;
                return 0; // NEUTRAL
            });
            const avgSentiment = sentimentValues.reduce((a, b) => a + b, 0) / (sentimentValues.length || 1);

            if (avgSentiment > 0.33) cluster.sentiment = 'POSITIVE';
            else if (avgSentiment < -0.33) cluster.sentiment = 'NEGATIVE';
            else cluster.sentiment = 'NEUTRAL';
        } else {
            cluster.generalSummary = naiveSummarize(cluster);
        }
        cluster.extras = extractUniqueParts(cluster);
    }

    return clusters;
};

const naiveSummarize = (cluster) => {
    // Combine descriptions from up to 3 unique articles to form a longer summary
    const uniqueDescriptions = [...new Set(cluster.articles.map(a => a.description).filter(Boolean))];
    return uniqueDescriptions.slice(0, 3).join(' ');
};

const extractUniqueParts = (cluster) => {
    return cluster.articles.map((article) => {
        const sourceName = article.source_name || article.source?.name || 'Unknown';
        const credibility = article.credibility_score !== undefined ? article.credibility_score : article.credibility;

        let sentiment = article.sentiment;
        if (!sentiment && article.sentiment_label) {
            sentiment = {
                label: article.sentiment_label,
                score: article.sentiment_score
            };
        }

        return {
            source: sourceName,
            unique: [article.title],
            url: article.url,
            credibility: credibility,
            sentiment: sentiment,
        };
    });
};

export const getClustersFromDB = async (category = 'general') => {
    if (!Cluster) return [];

    // Note: We might want to filter by category if we stored it on the cluster.
    // For now, we return all recent clusters or we need to add a category column to Cluster.
    // Assuming we just return the latest 20 clusters for now.

    try {
        const clusters = await Cluster.findAll({
            limit: 20,
            order: [['date', 'DESC']],
            include: [{
                model: Article,
                through: { attributes: [] } // Hide join table attributes
            }]
        });

        // Map to expected format
        return clusters.map(c => {
            const plain = c.get({ plain: true });
            return {
                id: plain.id,
                topic: plain.topic,
                generalSummary: plain.generalSummary,
                sentiment: plain.sentiment,
                date: plain.date,
                image: plain.image,
                count: plain.Articles ? plain.Articles.length : 0,
                articles: plain.Articles || [],
                extras: plain.Articles ? extractUniqueParts({ articles: plain.Articles }) : []
            };
        });
    } catch (error) {
        console.error('Error fetching clusters from DB:', error);
        return [];
    }
};

export const getClusterById = async (id) => {
    const clusterId = parseInt(id, 10);

    // Try DB first
    if (Cluster) {
        const cluster = await Cluster.findByPk(clusterId, {
            include: [{
                model: Article,
                through: { attributes: [] }
            }]
        });

        if (cluster) {
            const plain = cluster.get({ plain: true });
            return {
                id: plain.id,
                topic: plain.topic,
                generalSummary: plain.generalSummary,
                sentiment: plain.sentiment,
                date: plain.date,
                image: plain.image,
                count: plain.Articles ? plain.Articles.length : 0,
                articles: plain.Articles || [],
                extras: plain.Articles ? extractUniqueParts({ articles: plain.Articles }) : []
            };
        }
    }

    // Fallback to cache
    return cachedClusters.find((c) => c.id === clusterId);
};

