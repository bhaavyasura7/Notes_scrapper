const express = require("express");
const mongoose = require("mongoose");
const noteRoutes = require("./routes/noteRoutes");

const Note = require("./models/note");

const app = express();
const PORT = process.env.PORT || 5000;


app.use(express.json());

// Database Connection
mongoose
    .connect("mongodb://127.0.0.1:27017/notes_scrapper")
    .then(async () => {
        console.log("MongoDB Connected");
        const result = await Note.updateMany(
            { status: "pending" },
            { status: "failed", error: "Interrupted during processing" }
        );
        if (result.modifiedCount > 0) {
            console.log(`Cleaned up ${result.modifiedCount} interrupted tasks.`);
        }
    })
    .catch((err) => console.log("DB Connection Error:", err));

app.use("/api/notes", noteRoutes);


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
