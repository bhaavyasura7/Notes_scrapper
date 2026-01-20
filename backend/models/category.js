const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    isDefault: {
        type: Boolean,
        default: false
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    subCategories: [{
        name: {
            type: String,
            trim: true,
            required: true
        }
    }]
});

module.exports = mongoose.model('Category', CategorySchema);
