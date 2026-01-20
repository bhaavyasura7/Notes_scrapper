const express = require("express");
const { scrapeAndSave, getNoteById, getAllNotes } = require("../controllers/noteController");

const router = express.Router();

router.get("/", getAllNotes);
router.post("/scrape", scrapeAndSave);
router.get("/:id", getNoteById);

module.exports = router;
