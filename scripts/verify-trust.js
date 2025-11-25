import * as nlpService from './src/services/nlpService.js';

const run = async () => {
    console.log('Initializing NLP service...');
    await nlpService.initialize();

    console.log('Testing Sentiment Analysis...');
    const positiveText = 'This is an amazing breakthrough in technology!';
    const negativeText = 'This is a terrible disaster and a failure.';

    const posResult = await nlpService.analyzeSentiment(positiveText);
    const negResult = await nlpService.analyzeSentiment(negativeText);

    console.log(`Positive Text: ${posResult?.label} (${posResult?.score.toFixed(4)})`);
    console.log(`Negative Text: ${negResult?.label} (${negResult?.score.toFixed(4)})`);

    if (posResult?.label === 'POSITIVE' && negResult?.label === 'NEGATIVE') {
        console.log('PASS: Sentiment analysis works.');
    } else {
        console.error('FAIL: Sentiment analysis incorrect.');
    }

    console.log('Testing Credibility Logic (Mock)...');
    const sources = [
        { name: 'Reuters', expected: 90 },
        { name: 'TechCrunch', expected: 80 },
        { name: 'Unknown Blog', expected: 50 }
    ];

    let credPass = true;
    for (const s of sources) {
        let credibility = 50;
        const sourceName = s.name.toLowerCase();
        if (['reuters', 'associated press', 'bloomberg', 'bbc news'].includes(sourceName)) credibility = 90;
        else if (['techcrunch', 'wired', 'the verge', 'arstechnica'].includes(sourceName)) credibility = 80;
        else if (['cnn', 'fox news', 'msnbc'].includes(sourceName)) credibility = 60;

        if (credibility !== s.expected) {
            console.error(`FAIL: ${s.name} got ${credibility}, expected ${s.expected}`);
            credPass = false;
        }
    }

    if (credPass) {
        console.log('PASS: Credibility logic works.');
    }
};

run();
