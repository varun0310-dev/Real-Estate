const Notification = require('../models/Notification');
const User = require('../models/User');

let ioInstance = null;

/**
 * Register the Socket.IO server instance so any controller, socket handler,
 * or cron job can emit real-time notifications.
 */
const setNotificationIo = (io) => {
    ioInstance = io;
};

const getActiveRoleForUser = (user) => {
    if (!user) return 'buyer';
    if (user.userType === 'superadmin' || user.role === 'superadmin') {
        return 'superadmin';
    }
    if (user.userType === 'seller') return 'seller';
    return 'buyer';
};

const emitNotificationsToRooms = (notifications) => {
    if (!ioInstance || !Array.isArray(notifications) || notifications.length === 0) return;

    for (const notif of notifications) {
        const recipientId = String(notif.recipient);
        ioInstance.to(`user:${recipientId}`).emit('new_notification', notif);
    }
};

/**
 * Create and broadcast a single role-specific notification.
 * Failures are logged and swallowed so primary operations never break.
 */
const createNotification = async ({
    recipient,
    targetRole,
    type,
    title,
    message,
    link = '',
    metadata = {},
}) => {
    try {
        if (!recipient || !targetRole || !type || !title || !message) return null;

        const notification = await Notification.create({
            recipient,
            targetRole,
            type,
            title,
            message,
            link,
            metadata,
        });

        emitNotificationsToRooms([notification.toObject()]);
        return notification;
    } catch (err) {
        console.error('createNotification error:', err.message);
        return null;
    }
};

/**
 * Batch-create and broadcast the same notification to multiple recipients of a role.
 */
const notifyUsers = async ({
    recipients = [],
    targetRole,
    type,
    title,
    message,
    link = '',
    metadata = {},
}) => {
    try {
        if (!targetRole || !type || !title || !message) return [];

        const uniqueIds = [
            ...new Set(
                recipients
                    .filter(Boolean)
                    .map((id) => String(id))
            ),
        ];

        if (uniqueIds.length === 0) return [];

        const docs = uniqueIds.map((recipient) => ({
            recipient,
            targetRole,
            type,
            title,
            message,
            link,
            metadata,
        }));

        const inserted = await Notification.insertMany(docs, { ordered: false });
        emitNotificationsToRooms(inserted.map((doc) => (doc.toObject ? doc.toObject() : doc)));
        return inserted;
    } catch (err) {
        console.error('notifyUsers error:', err.message);
        return [];
    }
};

/**
 * Notify all active superadmins.
 */
const notifySuperadmins = async ({
    type,
    title,
    message,
    link = '',
    metadata = {},
    excludeUserId = null,
}) => {
    try {
        const admins = await User.find({
            $or: [{ userType: 'superadmin' }, { role: 'superadmin' }],
            status: { $ne: false },
        })
            .select('_id')
            .lean();

        const excludeStr = excludeUserId ? String(excludeUserId) : null;
        const recipientIds = admins
            .map((a) => String(a._id))
            .filter((id) => !excludeStr || id !== excludeStr);

        return await notifyUsers({
            recipients: recipientIds,
            targetRole: 'superadmin',
            type,
            title,
            message,
            link,
            metadata,
        });
    } catch (err) {
        console.error('notifySuperadmins error:', err.message);
        return [];
    }
};

/**
 * Notify all active users of a given role ('buyer' or 'seller').
 */
const notifyRoleUsers = async ({
    targetRole,
    type,
    title,
    message,
    link = '',
    metadata = {},
    excludeUserId = null,
}) => {
    try {
        if (!['buyer', 'seller'].includes(targetRole)) return [];

        const users = await User.find({
            userType: targetRole,
            status: { $ne: false },
        })
            .select('_id')
            .lean();

        const excludeStr = excludeUserId ? String(excludeUserId) : null;
        const recipientIds = users
            .map((u) => String(u._id))
            .filter((id) => !excludeStr || id !== excludeStr);

        return await notifyUsers({
            recipients: recipientIds,
            targetRole,
            type,
            title,
            message,
            link,
            metadata,
        });
    } catch (err) {
        console.error('notifyRoleUsers error:', err.message);
        return [];
    }
};

/**
 * Notify chat message recipient with the right targetRole based on the conversation.
 */
const notifyChatMessage = async ({ conversation, senderId, senderName, receiverId, text }) => {
    try {
        if (!conversation || !receiverId) return null;

        const receiverStr = String(receiverId);
        const isReceiverSeller = String(conversation.sellerId) === receiverStr;
        const targetRole = isReceiverSeller ? 'seller' : 'buyer';
        const preview = String(text || '').trim().slice(0, 80);

        return await createNotification({
            recipient: receiverId,
            targetRole,
            type: 'new_message',
            title: isReceiverSeller
                ? `New Message from ${senderName || 'Buyer'}`
                : `New Reply from ${senderName || 'Seller'}`,
            message: preview || 'Sent you a message.',
            link: `/dashboard/messages?conversationId=${conversation._id}`,
            metadata: {
                conversationId: conversation._id,
                senderId,
                propertyId: conversation.propertyId,
            },
        });
    } catch (err) {
        console.error('notifyChatMessage error:', err.message);
        return null;
    }
};

module.exports = {
    setNotificationIo,
    getActiveRoleForUser,
    createNotification,
    notifyUsers,
    notifySuperadmins,
    notifyRoleUsers,
    notifyChatMessage,
};
