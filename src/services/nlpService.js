import { pipeline } from '@xenova/transformers';
import OpenAI from 'openai';
import similarity from 'compute-cosine-similarity';

let extractor = null;
let sentimentAnalyzer = null;
let openai = null;

export const initialize = async () => {
    if (!extractor) {
        console.log('Loading embedding model...');
        extractor = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        console.log('Embedding model loaded.');
    }

    if (!sentimentAnalyzer) {
        console.log('Loading sentiment model...');
        sentimentAnalyzer = await pipeline('sentiment-analysis', 'Xenova/twitter-roberta-base-sentiment-latest');
        console.log('Sentiment model loaded.');
    }

    if (!openai && process.env.OPENAI_API_KEY) {
        openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
        console.log('OpenAI client initialized.');
    }
};

export const analyzeSentiment = async (text) => {
    if (!sentimentAnalyzer) await initialize();
    try {
        const result = await sentimentAnalyzer(text);
        // result is array like [{ label: 'positive', score: 0.99 }]
        const topResult = result[0];
        return {
            label: topResult.label.toUpperCase(), // 'positive' -> 'POSITIVE'
            score: topResult.score
        };
    } catch (error) {
        console.error('Sentiment analysis failed:', error.message);
        return null;
    }
};

export const getEmbedding = async (text) => {
    if (!extractor) await initialize();
    const output = await extractor(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
};

export const computeSimilarity = (vecA, vecB) => {
    return similarity(vecA, vecB);
};

export const generateSummary = async (texts) => {
    if (!openai) {
        return null; // Fallback to naive summary if no API key
    }

    try {
        const combinedText = texts.join('\n\n').substring(0, 10000); // Truncate to avoid token limits
        const response = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages: [
                {
                    role: 'system',
                    content: 'You are a helpful news assistant. Summarize the following articles into a comprehensive, detailed paragraph (approx 100-150 words) that captures the key facts and context. Do not use bullet points.',
                },
                {
                    role: 'user',
                    content: `Articles:\n${combinedText}`,
                },
            ],
        });

        return response.choices[0].message.content;
    } catch (error) {
        console.error('Error generating summary:', error.message);
        return null;
    }
};
