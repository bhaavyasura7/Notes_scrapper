const Note = require("../models/note");
const scrapePage = require("../scraper");
const { analyzeText } = require("../services/aiService");
const { extractKeyPoints } = require("../utils/textRank");

exports.scrapeAndSave = async (req, res) => {
  try {
    const { url, title, category, subCategory } = req.body;
    console.log("Input received:", { url, title, category, subCategory }); // DEBUG LOG

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    //Create a "Pending" note immediately in the DB
    const note = await Note.create({
      sourceUrl: url,
      title: title || "New Note",
      category: category || "General",
      subCategory: subCategory || "",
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

        // 1. Rule-Based Key Points (Zero AI Cost for Highlighting)
        // These are exact sentences from the text, perfect for highlighting
        const ruleBasedKeyPoints = extractKeyPoints(rawText, 5);

        // 2. Perform AI Analysis (Text) - Optional/Enhancement
        let aiSummary = "";
        let aiCategory = "General";

        try {
          const aiResult = await analyzeText(rawText);
          if (aiResult) {
            aiSummary = aiResult.summary;
            aiCategory = aiResult.category;
            // We could use AI keypoints, but rule-based are better for exact highlighting.
            // Let's use AI keypoints if available, but maybe we should store rule-based ones too?
            // The user said "If sentence IN keyPoints -> highlight". 
            // So let's use the rule-based ones for the `keyPoints` array to ensure highlighting works.
            // Or we can merge them? 
            // Let's stick to the User Request: "extractKeyPoints(rawContent, 5)" -> send to frontend.
            // So I will overwrite/prioritize ruleBasedKeyPoints for the `keyPoints` field.
          }
        } catch (aiErr) {
          console.warn("AI Text Analysis failed, using fallbacks", aiErr);
        }

        // 3. Images already have "explanation" from scraper (Rule-Based)

        // Update note with success data
        note.rawContent = rawText.slice(0, 6000);
        note.images = images; // Images now have metadata-based explanation
        note.summary = aiSummary || "Summary unavailable.";
        note.keyPoints = ruleBasedKeyPoints;
        // Log before update
        console.log("Category before update check:", note.category, "AI Category:", aiCategory);

        // Logic check:
        if ((!note.category || note.category === "General") && (aiCategory && aiCategory !== "Uncategorized" && aiCategory !== "General")) {
          console.log(`Updating category from '${note.category}' to '${aiCategory}'`);
          note.category = aiCategory;
        } else {
          console.log(`Keeping existing category: '${note.category}'`);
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

exports.deleteNote = async (req, res) => {
  try {
    const note = await Note.findByIdAndDelete(req.params.id);
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json({ message: "Note deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.updateNote = async (req, res) => {
  try {
    const { userNote } = req.body;
    const note = await Note.findByIdAndUpdate(
      req.params.id,
      { userNote },
      { new: true }
    );
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
exports.toggleFavorite = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id);
    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }
    note.favorite = !note.favorite;
    await note.save();
    res.json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.deleteImage = async (req, res) => {
  try {
    const { id, imageId } = req.params;
    const note = await Note.findById(id);

    if (!note) {
      return res.status(404).json({ error: "Note not found" });
    }

    // Use $pull to remove the embedded document by its _id
    note.images.pull({ _id: imageId });
    await note.save();

    res.json(note);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
