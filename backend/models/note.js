const mongoose = require("mongoose");

const ImageSchema = new mongoose.Schema({
    url: String,
    altText: String,
    explanation: String
});

const NoteSchema = new mongoose.Schema({
    sourceUrl: String,
    rawContent: String,
    title: String, // User provided or AI generated title
    summary: String,
    keyPoints: [String],
    category: String,
    subCategory: String,
    userNote: String,
    favorite: {
        type: Boolean,
        default: false
    },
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
