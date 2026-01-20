const mongoose = require("mongoose");

const ImageSchema = new mongoose.Schema({
    url: String,
    altText: String,
    explanation: String
});

const NoteSchema = new mongoose.Schema({
    sourceUrl: String,
    rawContent: String,
    summary: String,
    keyPoints: [String],
    category: String,
    images: [ImageSchema],
    status: {
        type: String,
        enum: ["pending", "completed", "failed"],
        default: "pending"
    },
    error: String,
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model("Note", NoteSchema);
