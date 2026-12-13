const Subscriber = require('../models/Subscriber');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');
const {
    getNewsletterWelcomeEmail,
    getNewsletterBroadcastEmail,
} = require('../utils/emailTemplates');
const { notifySuperadmins } = require('../utils/notificationService');

const getFrontendUrl = () => process.env.FRONTEND_URL || 'http://localhost:5173';

/**
 * Public: Subscribe to newsletter
 */
exports.subscribe = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email || !email.trim()) {
            return res.status(400).json({ message: 'Email address is required.' });
        }

        const normalizedEmail = email.trim().toLowerCase();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(normalizedEmail)) {
            return res.status(400).json({ message: 'Please enter a valid email address.' });
        }

        let subscriber = await Subscriber.findOne({ email: normalizedEmail });

        if (subscriber) {
            if (subscriber.status === 'subscribed') {
                return res.status(400).json({ message: 'You are already subscribed to our newsletter.' });
            }

            // Re-activate previously unsubscribed user
            subscriber.status = 'subscribed';
            subscriber.unsubscribedAt = null;
            subscriber.subscribedAt = new Date();
            subscriber.unsubscribeToken = crypto.randomBytes(24).toString('hex');
            await subscriber.save();
        } else {
            subscriber = new Subscriber({
                email: normalizedEmail,
                status: 'subscribed',
                unsubscribeToken: crypto.randomBytes(24).toString('hex'),
            });
            await subscriber.save();
        }

        // Send Welcome email with Unsubscribe Link
        const unsubscribeUrl = `${getFrontendUrl()}/unsubscribe?token=${subscriber.unsubscribeToken}`;
        try {
            const welcomeEmail = getNewsletterWelcomeEmail({
                email: subscriber.email,
                unsubscribeUrl,
            });
            await sendEmail({
                to: subscriber.email,
                subject: welcomeEmail.subject,
                html: welcomeEmail.html,
                text: welcomeEmail.text,
            });
            console.log(`📬 Newsletter welcome email sent to: ${subscriber.email}`);
        } catch (emailErr) {
            console.error('Failed to send newsletter welcome email:', emailErr.message);
        }

        await notifySuperadmins({
            type: 'new_subscriber',
            title: 'New Newsletter Subscriber',
            message: `${subscriber.email} subscribed to the newsletter.`,
            link: '/dashboard/subscribers',
            metadata: { subscriberId: subscriber._id },
        });

        return res.status(200).json({
            message: 'Thank you for subscribing! Check your inbox for confirmation.',
            subscriber: {
                email: subscriber.email,
                status: subscriber.status,
            },
        });
    } catch (err) {
        console.error('Newsletter subscribe error:', err.message);
        return res.status(500).json({ message: 'Server error. Please try again.' });
    }
};

/**
 * Public: Verify unsubscribe token
 */
exports.verifyUnsubscribeToken = async (req, res) => {
    try {
        const { token } = req.query;

        if (!token) {
            return res.status(400).json({ message: 'Token is required.' });
        }

        const subscriber = await Subscriber.findOne({ unsubscribeToken: token });
        if (!subscriber) {
            return res.status(404).json({ message: 'Invalid or expired unsubscribe link.' });
        }

        return res.status(200).json({
            email: subscriber.email,
            status: subscriber.status,
        });
    } catch (err) {
        return res.status(500).json({ message: 'Server error.' });
    }
};

/**
 * Public: Unsubscribe from newsletter
 */
exports.unsubscribe = async (req, res) => {
    try {
        const token = req.query.token || req.body.token;
        const email = req.body.email;

        const query = {};
        if (token) query.unsubscribeToken = token;
        else if (email) query.email = email.trim().toLowerCase();
        else {
            return res.status(400).json({ message: 'Unsubscribe token or email is required.' });
        }

        const subscriber = await Subscriber.findOne(query);

        if (!subscriber) {
            return res.status(404).json({ message: 'Subscriber record not found.' });
        }

        if (subscriber.status === 'unsubscribed') {
            return res.status(200).json({
                message: 'You are already unsubscribed from our newsletter.',
                subscriber,
            });
        }

        subscriber.status = 'unsubscribed';
        subscriber.unsubscribedAt = new Date();
        await subscriber.save();

        console.log(`🚫 Subscriber unsubscribed: ${subscriber.email}`);

        return res.status(200).json({
            message: 'You have been successfully unsubscribed from the newsletter.',
            subscriber,
        });
    } catch (err) {
        console.error('Unsubscribe error:', err.message);
        return res.status(500).json({ message: 'Server error. Please try again.' });
    }
};

/**
 * Superadmin: Get all subscribers with filters and stats
 */
exports.getAllSubscribers = async (req, res) => {
    try {
        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;
        const { status, search } = req.query;

        const query = {};
        if (status && status !== 'all') {
            query.status = status;
        }

        if (search && search.trim()) {
            query.email = new RegExp(search.trim(), 'i');
        }

        const [subscribers, total, totalCount, activeCount, unsubscribedCount] = await Promise.all([
            Subscriber.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Subscriber.countDocuments(query),
            Subscriber.countDocuments(),
            Subscriber.countDocuments({ status: 'subscribed' }),
            Subscriber.countDocuments({ status: 'unsubscribed' }),
        ]);

        return res.status(200).json({
            subscribers,
            currentPage: page,
            totalPages: Math.ceil(total / limit) || 1,
            totalSubscribers: total,
            stats: {
                total: totalCount,
                active: activeCount,
                unsubscribed: unsubscribedCount,
            },
        });
    } catch (err) {
        console.error('getAllSubscribers error:', err.message);
        return res.status(500).json({ message: 'Failed to retrieve subscribers.' });
    }
};

/**
 * Superadmin: Broadcast newsletter to all active subscribers
 */
exports.sendBroadcast = async (req, res) => {
    try {
        const { subject, title, content } = req.body;

        if (!subject || !subject.trim() || !content || !content.trim()) {
            return res.status(400).json({ message: 'Subject and email content are required.' });
        }

        const activeSubscribers = await Subscriber.find({ status: 'subscribed' });

        if (activeSubscribers.length === 0) {
            return res.status(400).json({ message: 'No active subscribers to send newsletter to.' });
        }

        let sentCount = 0;
        const errors = [];

        for (const sub of activeSubscribers) {
            try {
                const unsubscribeUrl = `${getFrontendUrl()}/unsubscribe?token=${sub.unsubscribeToken}`;
                const emailData = getNewsletterBroadcastEmail({
                    subject: subject.trim(),
                    title: title ? title.trim() : subject.trim(),
                    content: content.trim(),
                    unsubscribeUrl,
                });

                await sendEmail({
                    to: sub.email,
                    subject: emailData.subject,
                    html: emailData.html,
                    text: emailData.text,
                });

                sentCount++;
            } catch (sendErr) {
                console.error(`Failed to broadcast to ${sub.email}:`, sendErr.message);
                errors.push(sub.email);
            }
        }

        return res.status(200).json({
            message: `Newsletter broadcast sent successfully to ${sentCount} active subscriber(s)!`,
            sentCount,
            failedCount: errors.length,
        });
    } catch (err) {
        console.error('sendBroadcast error:', err.message);
        return res.status(500).json({ message: 'Failed to send broadcast: ' + err.message });
    }
};

/**
 * Superadmin: Toggle subscriber status (subscribe / unsubscribe)
 */
exports.toggleSubscriberStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const subscriber = await Subscriber.findById(id);

        if (!subscriber) {
            return res.status(404).json({ message: 'Subscriber not found.' });
        }

        if (subscriber.status === 'subscribed') {
            subscriber.status = 'unsubscribed';
            subscriber.unsubscribedAt = new Date();
        } else {
            subscriber.status = 'subscribed';
            subscriber.unsubscribedAt = null;
            subscriber.subscribedAt = new Date();
        }

        await subscriber.save();

        return res.status(200).json({
            message: `Subscriber marked as ${subscriber.status}.`,
            subscriber,
        });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to toggle status.' });
    }
};

/**
 * Superadmin: Delete subscriber
 */
exports.deleteSubscriber = async (req, res) => {
    try {
        const { id } = req.params;
        const subscriber = await Subscriber.findByIdAndDelete(id);

        if (!subscriber) {
            return res.status(404).json({ message: 'Subscriber not found.' });
        }

        return res.status(200).json({ message: 'Subscriber deleted successfully.' });
    } catch (err) {
        return res.status(500).json({ message: 'Failed to delete subscriber.' });
    }
};
