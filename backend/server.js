const express = require("express");
const mongoose = require("mongoose");
const noteRoutes = require("./routes/noteRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const { seedCategories } = require("./controllers/categoryController");

const Note = require("./models/note");

const app = express();
const cors = require("cors");
const PORT = process.env.PORT || 5000;


app.use(express.json());
app.use(cors());

// Database Connection
mongoose
    .connect("mongodb://127.0.0.1:27017/notes_scrapper")
    .then(async () => {
        console.log("MongoDB Connected");
        await seedCategories(); // Seed defaults
        const result = await Note.updateMany(
            { status: "pending" },
            { status: "failed", error: "Interrupted during processing" }
        );
        if (result.modifiedCount > 0) {
            console.log(`Cleaned up ${result.modifiedCount} interrupted tasks.`);
        }
    })
    .catch((err) => console.log("DB Connection Error:", err));

console.log("Registering Note Routes...");
app.use("/api/notes", noteRoutes);
console.log("Registering Category Routes...");
app.use("/api/categories", categoryRoutes);


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
    console.log(`Routes available: /api/notes, /api/categories`);
});
