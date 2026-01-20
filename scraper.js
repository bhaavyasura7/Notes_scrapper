const axios = require("axios");
const cheerio = require("cheerio");

async function scrapePage(url) {
    // 1. Download HTML
    const response = await axios.get(url, {
        timeout: 10000, // 10s timeout
        headers: {
            "User-Agent":
                "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36"
        }
    });
    const html = response.data;

    // 2. Load HTML into cheerio
    const $ = cheerio.load(html);

    // 3. Remove noise
    $("script, style, nav, footer, header").remove();

    // 4. Extract readable text
    // Prioritize specific content containers to avoid duplicates (e.g. article inside main)
    let $content;
    if ($("#mw-content-text").length) $content = $("#mw-content-text");
    else if ($("article").length) $content = $("article");
    else if ($("main").length) $content = $("main");
    else $content = $("body");

    const paragraphs = $content.find("p");

    // 4.1 Check for listing page (too little content)
    if (paragraphs.length < 5) {
        return { rawText: "", images: [], pageType: "listing" };
    }

    const rawText = paragraphs
        .map((_, el) => $(el).text())
        .get()
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();

    // Extract images
    const images = [];

    $content.find("img").each((_, el) => {
        // Limit to 5 images to save resources
        if (images.length >= 5) return false;

        let src = $(el).attr("src");
        const alt = $(el).attr("alt") || "";

        if (!src) return;

        // Filter unwanted images (Icons, UI elements, placeholders)
        if (alt.toLowerCase().includes("icon")) return;
        if (src.includes("Ambox")) return;
        if (src.includes("Question_book")) return;
        if (src.includes("magnify-clip")) return;
        if (src.includes("grey-placeholder")) return;
        if (src.includes("sprite")) return;

        try {
            //URL resolution (handles //, /, and relative paths)
            src = new URL(src, url).href;
        } catch (e) {
            return;
        }

        images.push({
            url: src,
            altText: alt
        });
    });

    return { rawText, images, pageType: "article" };
}

module.exports = scrapePage;
