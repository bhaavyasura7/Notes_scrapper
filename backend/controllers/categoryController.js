const Category = require('../models/category');

const DEFAULT_CATEGORIES = [
    "General",
    "News & Current Affairs",
    "Technology",
    "Education & Learning",
    "Business & Economy",
    "Personal Notes",
    "Projects & Ideas"
];

exports.seedCategories = async () => {
    try {
        const count = await Category.countDocuments();
        if (count === 0) {
            console.log("Seeding default categories...");
            const docs = DEFAULT_CATEGORIES.map(name => ({
                name,
                isDefault: name === "General"
            }));
            await Category.insertMany(docs);
            console.log("Categories seeded successfully.");
        }
    } catch (error) {
        console.error("Error seeding categories:", error);
    }
};

exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.find().sort({ name: 1 });
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.createCategory = async (req, res) => {
    try {
        const { name, subCategories } = req.body;
        if (!name) return res.status(400).json({ error: "Name is required" });

        const category = await Category.create({ name, subCategories: subCategories || [] });
        res.status(201).json(category);
    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({ error: "Category already exists" });
        }
        res.status(500).json({ error: error.message });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { name, subCategories } = req.body;
        const updateData = {};
        if (name) updateData.name = name;
        if (subCategories) updateData.subCategories = subCategories;

        const category = await Category.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true }
        );
        if (!category) return res.status(404).json({ error: "Category not found" });
        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ error: "Category not found" });

        // Optional: Prevent deleting default categories if desired, but user didn't specify.
        // if (category.isDefault) return res.status(400).json({ error: "Cannot delete default category" });

        await Category.findByIdAndDelete(req.params.id);
        res.json({ message: "Category deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
