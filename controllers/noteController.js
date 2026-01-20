const Note = require("../models/note");
const scrapePage = require("../scraper");
const { analyzeText } = require("../services/aiService");

exports.scrapeAndSave = async (req, res) => {
  try {
    const { url } = req.body;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    //Create a "Pending" note immediately in the DB
    const note = await Note.create({
      sourceUrl: url,
      status: "pending"
    });

    // Respond to the client immediately (Fast!)
    res.status(202).json({
      message: "Scraping started",
      noteId: note._id,
      status: "pending"
    });

    //Perform the heavy lifting in the background
    (async () => {
      try {
        const { rawText, images, pageType } = await scrapePage(url);

        if (pageType === "listing") {
          note.status = "failed";
          note.error = "Listing page detected. Please select an article.";
          await note.save();
          return;
        }

        // Perform AI Analysis (Text)
        const aiResult = await analyzeText(rawText);

        // Perform AI Vision (Process max 3 images to save time/quota)
        const { analyzeImage } = require("../services/aiService");

        const imagesToAnalyze = images.slice(0, 3);
        const remainingImages = images.slice(3);

        const analyzedImages = await Promise.all(
          imagesToAnalyze.map(async (img) => {
            const explanation = await analyzeImage(img.url);
            return {
              ...img,
              explanation: explanation || "No explanation available"
            };
          })
        );

        const processedImages = [...analyzedImages, ...remainingImages];

        // Update note with success data
        note.rawContent = rawText.slice(0, 6000);
        note.images = processedImages;

        if (aiResult) {
          note.summary = aiResult.summary;
          note.keyPoints = aiResult.keyPoints;
          note.category = aiResult.category;
        }

        note.status = "completed";
        await note.save();
        console.log(`Scraping completed for ${url}`);
      } catch (err) {
        console.error(`Scraping failed for ${url}:`, err.message);
        // Update note with error
        note.status = "failed";
        note.error = err.message;
        await note.save();
      }
    })();

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
