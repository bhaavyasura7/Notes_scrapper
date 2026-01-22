const { GoogleGenerativeAI } = require("@google/generative-ai");
const path = require("path");
require("dotenv").config({ path: path.resolve(__dirname, "../.env") });

if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing in environment");
}

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
// Reverting to gemini-2.0-flash (Confirmed working with Rate Limits)
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function generateWithRetry(callGen, retries = 3) {
    for (let i = 0; i < retries; i++) {
        try {
            return await callGen();
        } catch (error) {
            if ((error.message.includes("429") || error.status === 429) && i < retries - 1) {
                let waitTime = (i + 1) * 2000;
                const match = error.message.match(/retry in ([\d\.]+)s/);
                if (match && match[1]) {
                    waitTime = Math.ceil(parseFloat(match[1])) * 1000 + 1000;
                }
                await delay(waitTime);
            } else {
                throw error;
            }
        }
    }
}

function getFallbackData(text, reason = "Error") {
    // Fallback: Use the first 300 characters of the raw text as the summary
    const cleanText = text ? text.replace(/\s+/g, ' ').trim().slice(0, 300) + '...' : `Content unavailable (${reason})`;

    return {
        summary: cleanText,
        keyPoints: ["AI analysis unavailable - showing raw content preview."],
        category: "General"
    };
}

async function analyzeText(text) {
    if (!process.env.GEMINI_API_KEY) return getFallbackData(text, "Missing Key");

    try {
        const prompt = `
      Analyze the following text and provide a result in strict JSON format.
      Structure: { "summary": "sentences", "keyPoints": ["points"], "category": "word" }
      Text: ${text.slice(0, 8000)}
    `;

        const result = await generateWithRetry(() => model.generateContent(prompt));
        const textResponse = result.response.text();
        const jsonMatch = textResponse.match(/\{[\s\S]*\}/);

        if (!jsonMatch) throw new Error("No JSON found");

        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        console.error("AI Error:", error.message);
        return getFallbackData(text, error.message);
    }
}



module.exports = { analyzeText };
