const axios = require("axios");

const TEST_URL = "https://www.thehindu.com/news/national/uttar-pradesh/uttar-pradesh-election-special-intensive-revision-draft-voter-list/article70477580.ece";

async function verifyFix() {
    console.log(`🚀 Starting verification for: ${TEST_URL}`);
    try {
        // 1. Start Scraping
        const startRes = await axios.post("http://localhost:5000/api/notes/scrape", { url: TEST_URL });
        const noteId = startRes.data.noteId;
        console.log(`✅ Scraping started. Note ID: ${noteId}`);

        // 2. Poll for completion
        let status = "pending";
        let noteData = null;
        let attempts = 0;
        const maxAttempts = 30; // 60 seconds max

        process.stdout.write("⏳ Waiting for AI processing...");
        while (status === "pending" && attempts < maxAttempts) {
            await new Promise(r => setTimeout(r, 2000));
            const noteRes = await axios.get(`http://localhost:5000/api/notes/${noteId}`);
            noteData = noteRes.data;
            status = noteData.status;
            process.stdout.write(".");
            attempts++;
        }
        console.log("");

        // 3. Check results
        if (status === "completed") {
            console.log("✅ Status is 'completed'");
            if (noteData.summary && noteData.summary.length > 0) {
                console.log("✅ SUCCESS: AI Summary is present!");
                console.log("Summary Preview:", noteData.summary.substring(0, 100) + "...");
                console.log("Key Points:", noteData.keyPoints);
                console.log("Category:", noteData.category);
            } else {
                console.error("❌ FAILURE: Status is completed but AI Summary is MISSING.");
                console.log("Full Note Data:", JSON.stringify(noteData, null, 2));
            }
        } else if (status === "failed") {
            console.error("❌ FAILURE: Scraping failed.");
            console.error("Error Message:", noteData.error);
        } else {
            console.error("❌ TIMEOUT: Scraper is still pending after 60 seconds.");
        }

    } catch (error) {
        console.error("\n❌ Request Error:", error.message);
        if (error.response) console.error(error.response.data);
    }
}

verifyFix();
