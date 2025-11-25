import stringSimilarity from 'string-similarity';
import * as nlpService from './src/services/nlpService.js';

const title1 = "'Pran jaye par vachan na jaye': PM Modi after hoisting sacred flag at Ayodhya Ram Mandir";
const title2 = "Ayodhya Ram temple: PM Modi hoists saffron flag marking completion of construction";

async function checkSimilarity() {
    console.log('Analyzing similarity between:');
    console.log(`1. ${title1}`);
    console.log(`2. ${title2}\n`);

    // Heuristic
    const heuristicScore = stringSimilarity.compareTwoStrings(title1, title2);
    console.log(`Heuristic Score (Dice's Coefficient): ${heuristicScore.toFixed(4)}`);

    // Semantic
    await nlpService.initialize();
    const emb1 = await nlpService.getEmbedding(title1);
    const emb2 = await nlpService.getEmbedding(title2);
    const semanticScore = nlpService.computeSimilarity(emb1, emb2);
    console.log(`Semantic Score (Cosine Similarity): ${semanticScore.toFixed(4)}`);
}

checkSimilarity();
