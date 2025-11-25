import 'dotenv/config';
import * as nlpService from './src/services/nlpService.js';

const positiveTexts = [
    "PM Modi hoists saffron flag marking completion of construction",
    "India wins the World Cup!",
    "Stock market hits all-time high",
    "New cure for cancer discovered"
];

const negativeTexts = [
    "War breaks out in the region",
    "Economy crashes, thousands lose jobs",
    "Murder suspect arrested"
];

async function testSentiment() {
    console.log('Testing Sentiment Analysis...\n');
    await nlpService.initialize();

    console.log('--- Positive Texts ---');
    for (const text of positiveTexts) {
        const result = await nlpService.analyzeSentiment(text);
        console.log(`Text: "${text}"`);
        console.log(`Score: ${result.score.toFixed(4)}, Label: ${result.label}\n`);
    }

    console.log('--- Negative Texts ---');
    for (const text of negativeTexts) {
        const result = await nlpService.analyzeSentiment(text);
        console.log(`Text: "${text}"`);
        console.log(`Score: ${result.score.toFixed(4)}, Label: ${result.label}\n`);
    }
}

testSentiment();
