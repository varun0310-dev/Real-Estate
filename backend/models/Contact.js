const mongoose = require('mongoose');

const replySchema = new mongoose.Schema({
    replyMessage: { type: String, required: true, trim: true },
    repliedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    repliedByName: { type: String, default: 'Admin' },
    repliedAt: { type: Date, default: Date.now },
});

const contactSchema = new mongoose.Schema(
    {
        name: { type: String, required: true, trim: true },
        email: { type: String, required: true, trim: true, lowercase: true },
        phone: { type: String, trim: true, default: '' },
        message: { type: String, required: true, trim: true },
        status: {
            type: String,
            enum: ['pending', 'replied'],
            default: 'pending',
        },
        replies: [replySchema],
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Contact', contactSchema);
