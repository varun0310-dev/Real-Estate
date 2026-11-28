const mongoose = require('mongoose');

const blogSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Blog title is required'],
        trim: true,
    },
    summary: {
        type: String,
        trim: true,
        default: '',
    },
    content: {
        type: String,
        required: [true, 'Blog content is required'],
    },
    author: {
        type: String,
        default: 'Super Admin',
        trim: true,
    },
    category: {
        type: String,
        default: 'Real Estate',
        trim: true,
    },
    image: {
        type: String,
        default: '',
    },
    readTime: {
        type: String,
        default: '3 min read',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    }
});

// Auto-derive summary and readTime if not explicitly provided
blogSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    
    if (!this.summary && this.content) {
        // Strip any HTML tags if present and grab first 160 characters
        const plainText = this.content.replace(/<[^>]*>?/gm, '').trim();
        this.summary = plainText.length > 160 ? plainText.substring(0, 160) + '...' : plainText;
    }

    if (!this.readTime && this.content) {
        const words = this.content.trim().split(/\s+/).length;
        const minutes = Math.max(1, Math.ceil(words / 200));
        this.readTime = `${minutes} min read`;
    }

    next();
});

module.exports = mongoose.model('Blog', blogSchema);
