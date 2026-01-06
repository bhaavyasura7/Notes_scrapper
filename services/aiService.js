const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

// Initialize Gemini
if (!process.env.GEMINI_API_KEY) {
    throw new Error("GEMINI_API_KEY missing in environment");
}
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

async function analyzeText(text) {
    if (!process.env.GEMINI_API_KEY) {
        console.warn("Skipping AI Analysis: GEMINI_API_KEY is missing in .env");
        return null;
    }

    try {
        const prompt = `
      Analyze the following text and provide a result in strict JSON format.
      Do not include markdown code blocks.
      Structure:
      {
        "summary": "Concise summary (max 3 sentences)",
        "keyPoints": ["Point 1", "Point 2", "Point 3"],
        "category": "One word category"
      }

      Text content:
      ${text.slice(0, 8000)}
    `;

        const result = await model.generateContent(prompt);
        const response = await result.response;
        let textResponse = response.text();

       
        const jsonMatch = textResponse.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error("No JSON found in AI response");
        }

        return JSON.parse(jsonMatch[0]);
    } catch (error) {
        console.error("AI Text Analysis Error:", error.message);
        return null;
    }
}

async function analyzeImage(imageUrl) {
    if (!process.env.GEMINI_API_KEY) return null;

    try {
        // Fetch image as binary buffer
        const axios = require("axios");
        const response = await axios.get(imageUrl, {
            responseType: "arraybuffer",
            headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36"
            }
        });
        const imageBuffer = Buffer.from(response.data);

        const prompt = "Describe this image in one concise sentence.";

        // Prepare image for Gemini
        const imagePart = {
            inlineData: {
                data: imageBuffer.toString("base64"),
                mimeType: response.headers["content-type"] || "image/jpeg",
            },
        };

        const result = await model.generateContent([prompt, imagePart]);
        return result.response.text().trim();
    } catch (error) {
        console.error("AI Vision Error:", error.message);
        return null; 
    }
}

module.exports = { analyzeText, analyzeImage };
