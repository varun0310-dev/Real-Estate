const mongoose = require('mongoose');
const crypto = require('crypto');

const subscriberSchema = new mongoose.Schema(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        status: {
            type: String,
            enum: ['subscribed', 'unsubscribed'],
            default: 'subscribed',
        },
        unsubscribeToken: {
            type: String,
            unique: true,
            default: () => crypto.randomBytes(24).toString('hex'),
        },
        subscribedAt: {
            type: Date,
            default: Date.now,
        },
        unsubscribedAt: {
            type: Date,
            default: null,
        },
    },
    {
        timestamps: true,
    }
);

module.exports = mongoose.model('Subscriber', subscriberSchema);
