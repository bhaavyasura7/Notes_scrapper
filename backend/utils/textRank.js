const nlp = require("compromise");

/**
 * Basic TextRank-like algorithm to extract key sentences.
 * 1. Tokenize into sentences.
 * 2. Calculate word frequencies (excluding stop words).
 * 3. Score sentences by summing word frequencies.
 * 4. Return top N sentences.
 */
function extractKeyPoints(text, numPoints = 5) {
    if (!text) return [];

    const doc = nlp(text);
    const sentences = doc.sentences().out('array');

    if (sentences.length === 0) return [];

    // Calculate word frequencies
    const wordFreq = {};
    const terms = doc.terms().out('array');
    const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'it', 'this', 'that', 'i', 'you', 'he', 'she', 'they', 'we']);

    terms.forEach(term => {
        const word = term.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (word && !stopWords.has(word) && word.length > 2) {
            wordFreq[word] = (wordFreq[word] || 0) + 1;
        }
    });

    // Score sentences
    const scoredSentences = sentences.map(sentence => {
        const words = sentence.toLowerCase().match(/\b\w+\b/g) || [];
        let score = 0;
        words.forEach(word => {
            if (wordFreq[word]) {
                score += wordFreq[word];
            }
        });
        // Normalize by length to avoid favoring just long sentences
        return {
            text: sentence,
            score: words.length > 0 ? score / words.length : 0
        };
    });

    // Sort by score descending and take top N
    scoredSentences.sort((a, b) => b.score - a.score);

    // Return just the text
    return scoredSentences.slice(0, numPoints).map(s => s.text);
}

module.exports = { extractKeyPoints };
