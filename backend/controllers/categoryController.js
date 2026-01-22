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

const Note = require('../models/note');

exports.updateCategory = async (req, res) => {
    try {
        const { name, subCategories } = req.body;
        const categoryId = req.params.id;

        const currentCategory = await Category.findById(categoryId);
        if (!currentCategory) return res.status(404).json({ error: "Category not found" });

        // Handle Sub-category deletion
        if (subCategories) {
            // Find sub-categories that are present in DB but missing in the update payload
            const newSubCatNames = subCategories.map(s => s.name);
            const deletedSubCats = currentCategory.subCategories.filter(
                oldSub => !newSubCatNames.includes(oldSub.name)
            );

            if (deletedSubCats.length > 0) {
                const deletedNames = deletedSubCats.map(s => s.name);
                console.log(`Cascading deletion for sub-categories: ${deletedNames.join(', ')} in category: ${currentCategory.name}`);

                // Delete notes associated with these sub-categories
                await Note.deleteMany({
                    category: currentCategory.name,
                    subCategory: { $in: deletedNames }
                });
            }
        }

        const updateData = {};
        if (name) {
            // If category name changes, we should ideally update notes too, but user didn't ask for that specifically yet. 
            // Assuming rename is just rename, but let's stick to the deletion request.
            updateData.name = name;
        }
        if (subCategories) updateData.subCategories = subCategories;

        const updatedCategory = await Category.findByIdAndUpdate(
            categoryId,
            updateData,
            { new: true }
        );
        res.json(updatedCategory);
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: error.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const category = await Category.findById(req.params.id);
        if (!category) return res.status(404).json({ error: "Category not found" });

        // Cascade delete all notes in this category
        console.log(`Cascading deletion for category: ${category.name}`);
        await Note.deleteMany({ category: category.name });

        await Category.findByIdAndDelete(req.params.id);
        res.json({ message: "Category and associated notes deleted" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
