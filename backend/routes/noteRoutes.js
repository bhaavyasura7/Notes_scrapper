const express = require("express");
const { scrapeAndSave, getNoteById, getAllNotes, deleteNote, updateNote, toggleFavorite } = require("../controllers/noteController");

const router = express.Router();

router.get("/", getAllNotes);
router.post("/scrape", scrapeAndSave);
router.get("/:id", getNoteById);
router.put("/:id", updateNote);
router.put("/:id/favorite", toggleFavorite);
router.delete("/:id/images/:imageId", require("../controllers/noteController").deleteImage);
router.delete("/:id", deleteNote);

module.exports = router;
