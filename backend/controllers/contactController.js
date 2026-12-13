const Contact = require('../models/Contact');
const sendEmail = require('../utils/sendEmail');
const {
    getContactAdminEmail,
    getContactUserEmail,
    getContactReplyEmail,
} = require('../utils/emailTemplates');
const { notifySuperadmins } = require('../utils/notificationService');

/**
 * Public: Submit contact us form
 */
exports.submitContactForm = async (req, res) => {
    try {
        const { name, email, phone, message } = req.body;

        if (!name || !email || !message) {
            return res.status(400).json({ message: 'Name, email, and message are required.' });
        }

        // Save to DB
        const contact = new Contact({
            name: name.trim(),
            email: email.trim(),
            phone: phone ? phone.trim() : '',
            message: message.trim(),
            status: 'pending',
            replies: [],
        });
        await contact.save();

        await notifySuperadmins({
            type: 'new_contact',
            title: 'New Contact Inquiry',
            message: `${contact.name} (${contact.email}) submitted a contact message.`,
            link: '/dashboard/contacts',
            metadata: { contactId: contact._id },
        });

        // Admin recipient: ensure reliableauthentication@gmail.com is always used
        const adminRecipient = (process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL !== 'admin@gmail.com')
            ? process.env.ADMIN_EMAIL
            : 'reliableauthentication@gmail.com';

        // Send notification email to admin
        try {
            const adminTemplate = getContactAdminEmail({
                name: contact.name,
                email: contact.email,
                phone: contact.phone,
                message: contact.message,
            });
            await sendEmail({
                to: adminRecipient,
                subject: adminTemplate.subject,
                html: adminTemplate.html,
                text: adminTemplate.text,
            });
            console.log(`📩 Contact notification sent to admin: ${adminRecipient}`);
        } catch (emailErr) {
            console.error('Failed to send admin contact email:', emailErr.message);
        }

        return res.status(200).json({
            message: 'Your message has been sent successfully. We will be in touch shortly!',
            contact,
        });
    } catch (err) {
        console.error('Contact form submission error:', err.message);
        return res.status(500).json({ message: 'Server error. Please try again later.' });
    }
};

/**
 * Superadmin: Get all contact messages with stats, search & pagination
 */
exports.getAllContacts = async (req, res) => {
    try {
        // Automatically backfill any legacy contacts without status
        await Contact.updateMany(
            { status: { $exists: false } },
            { $set: { status: 'pending', replies: [], phone: '' } }
        );

        const page = parseInt(req.query.page, 10) || 1;
        const limit = parseInt(req.query.limit, 10) || 10;
        const skip = (page - 1) * limit;
        const { status, search } = req.query;

        const query = {};

        if (status && status !== 'all') {
            if (status === 'pending') {
                query.status = { $ne: 'replied' };
            } else {
                query.status = status;
            }
        }

        if (search && search.trim()) {
            const regex = new RegExp(search.trim(), 'i');
            const searchFields = [
                { name: regex },
                { email: regex },
                { phone: regex },
                { message: regex },
            ];
            if (query.status) {
                query.$and = [{ status: query.status }, { $or: searchFields }];
                delete query.status;
            } else {
                query.$or = searchFields;
            }
        }

        const [contacts, total, totalCount, pendingCount, repliedCount] = await Promise.all([
            Contact.find(query)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .populate('replies.repliedBy', 'name email'),
            Contact.countDocuments(query),
            Contact.countDocuments(),
            Contact.countDocuments({ status: { $ne: 'replied' } }),
            Contact.countDocuments({ status: 'replied' }),
        ]);

        return res.status(200).json({
            contacts,
            currentPage: page,
            totalPages: Math.ceil(total / limit) || 1,
            totalContacts: total,
            stats: {
                total: totalCount,
                pending: pendingCount,
                replied: repliedCount,
            },
        });
    } catch (err) {
        console.error('getAllContacts error:', err.message);
        return res.status(500).json({ message: 'Failed to retrieve contact messages.' });
    }
};

/**
 * Superadmin: Reply to a contact message and record history
 */
exports.replyToContact = async (req, res) => {
    try {
        const { id } = req.params;
        const { replyMessage } = req.body;

        if (!replyMessage || !replyMessage.trim()) {
            return res.status(400).json({ message: 'Reply message cannot be empty.' });
        }

        const contact = await Contact.findById(id);
        if (!contact) {
            return res.status(404).json({ message: 'Contact message not found.' });
        }

        const adminName = req.user?.name || 'Reliable Spaces Team';

        // 1. Send reply email to the user
        const replyEmailTemplate = getContactReplyEmail({
            name: contact.name,
            originalMessage: contact.message,
            replyMessage: replyMessage.trim(),
            adminName,
        });

        await sendEmail({
            to: contact.email,
            subject: replyEmailTemplate.subject,
            html: replyEmailTemplate.html,
            text: replyEmailTemplate.text,
        });

        // 2. Append reply to history and update status
        contact.replies.push({
            replyMessage: replyMessage.trim(),
            repliedBy: req.user?._id,
            repliedByName: adminName,
            repliedAt: new Date(),
        });
        contact.status = 'replied';
        await contact.save();

        console.log(`✅ Admin reply sent to ${contact.email} for inquiry ${contact._id}`);

        return res.status(200).json({
            message: 'Reply sent successfully to ' + contact.email,
            contact,
        });
    } catch (err) {
        console.error('replyToContact error:', err.message);
        return res.status(500).json({ message: 'Failed to send reply: ' + err.message });
    }
};

/**
 * Superadmin: Delete a contact message
 */
exports.deleteContact = async (req, res) => {
    try {
        const { id } = req.params;
        const contact = await Contact.findByIdAndDelete(id);

        if (!contact) {
            return res.status(404).json({ message: 'Contact message not found.' });
        }

        return res.status(200).json({ message: 'Contact message deleted successfully.' });
    } catch (err) {
        console.error('deleteContact error:', err.message);
        return res.status(500).json({ message: 'Failed to delete contact message.' });
    }
};
