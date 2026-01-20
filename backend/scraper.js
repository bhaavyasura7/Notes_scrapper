const puppeteer = require("puppeteer");
const cheerio = require("cheerio");

async function scrapePage(url) {
    let browser;
    try {
        browser = await puppeteer.launch({
            headless: "new",
            args: ["--no-sandbox", "--disable-setuid-sandbox"]
        });
        const page = await browser.newPage();

        // Emulate a real user agent
        await page.setUserAgent("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/115.0.0.0 Safari/537.36");

        // Navigate to URL and wait for content
        await page.goto(url, { waitUntil: "networkidle2", timeout: 45000 });

        // Auto-scroll to trigger lazy loading
        await autoScroll(page);

        // Get HTML content
        const html = await page.content();

        // 2. Load HTML into cheerio
        const $ = cheerio.load(html);

        // 3. Remove noise
        $("script, style, nav, footer, header, aside, .ad-container, .advertisement, iframe").remove();

        // 4. Extract readable text
        let $content;

        // Robust Selector Strategy
        // 1. Precise HT Selectors (often change, so we add multiple variations)
        if ($(".storyDetail").length) $content = $(".storyDetail");
        else if ($(".story-detail").length) $content = $(".story-detail");
        else if ($(".article-body").length) $content = $(".article-body");
        else if ($("[data-article-body]").length) $content = $("[data-article-body]");
        // 2. Generic Article Containers
        else if ($("article").length) $content = $("article");
        else if ($("main").length) $content = $("main");
        else if ($("#content").length) $content = $("#content");
        // 3. Fallback: Content Text container often used in Wikis/Notes
        else if ($("#mw-content-text").length) $content = $("#mw-content-text");
        // 4. Nuclear Option: Just grab the body
        else $content = $("body");

        console.log("Scraper Content Container Found:", $content.length > 0, "Tag:", $content.prop("tagName"), "Class:", $content.attr("class"));

        const paragraphs = $content.find("p");
        console.log("Paragraphs found:", paragraphs.length);

        if (paragraphs.length < 3) {
            console.warn("Too few paragraphs found. Dumping all body paragraphs as fallback.");
            const allP = $("body").find("p");
            if (allP.length > 3) {
                return {
                    rawText: allP.map((_, el) => $(el).text()).get().join(" ").replace(/\s+/g, " ").trim(),
                    images: [], // separate image logic for body is messy, skipping for fallback
                    pageType: "article_fallback"
                };
            }
            return { rawText: "", images: [], pageType: "listing" };
        }

        const rawText = paragraphs
            .map((_, el) => $(el).text())
            .get()
            .join(" ")
            .replace(/\s+/g, " ")
            .trim();

        // Extract images
        // Extract images with metadata
        const images = [];
        $content.find("img").each((_, el) => {
            if (images.length >= 5) return false;

            const $img = $(el);
            let src = $img.attr("src") || $img.attr("data-src");
            let alt = $img.attr("alt") || "";
            const title = $img.attr("title") || "";

            // 1. Check <figcaption>
            let caption = "";
            const $figure = $img.closest("figure");
            if ($figure.length) {
                caption = $figure.find("figcaption").text().trim();
            }

            // 2. Check surrounding text (fallback if no caption)
            let surroundingText = "";
            if (!caption) {
                const prev = $img.parent().prev().text().trim();
                const next = $img.parent().next().text().trim();
                if (prev.length > 10 && prev.length < 150) surroundingText = prev;
                else if (next.length > 10 && next.length < 150) surroundingText = next;
            }

            // Construct Explaination Priority: Caption > Title > Surrounding > Alt
            let explanation = caption || title || surroundingText || alt || "No description available.";

            if (!src) return;

            if (alt.toLowerCase().includes("icon")) return;
            if (src.includes("sprite")) return;

            try {
                // Handle relative URLs
                if (src.startsWith("//")) src = "https:" + src;
                else if (src.startsWith("/")) src = new URL(src, url).href;

                images.push({
                    url: src,
                    altText: alt,
                    explanation: explanation // Store extracted metadata as "explanation"
                });
            } catch (e) {
                // ignore invalid urls
            }
        });

        return { rawText, images, pageType: "article" };

    } catch (error) {
        console.error("Puppeteer Scrape Error:", error.message);
        throw new Error("Failed to load page content.");
    } finally {
        if (browser) await browser.close();
    }
}

async function autoScroll(page) {
    await page.evaluate(async () => {
        await new Promise((resolve) => {
            let totalHeight = 0;
            const distance = 100;
            const timer = setInterval(() => {
                const scrollHeight = document.body.scrollHeight;
                window.scrollBy(0, distance);
                totalHeight += distance;

                if (totalHeight >= scrollHeight - window.innerHeight) {
                    clearInterval(timer);
                    resolve();
                }
            }, 100);
        });
    });
}

module.exports = scrapePage;
