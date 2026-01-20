const scrapePage = require("./scraper");

const url = "https://www.hindustantimes.com/india-news/bid-to-scare-investors-tdp-hits-back-at-jagan-over-amaravati-remark-101767985797170.html";

(async () => {
    try {
        console.log("Starting scrape for:", url);
        const result = await scrapePage(url);
        console.log("--- RESULT ---");
        console.log("Page Type:", result.pageType);
        console.log("Text Length:", result.rawText.length);
        console.log("Image Count:", result.images.length);
        console.log("First 500 chars:", result.rawText.slice(0, 500));
    } catch (error) {
        console.error("Scrape Failed:", error);
    }
})();
