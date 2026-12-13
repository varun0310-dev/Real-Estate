const mongoose = require('mongoose');
const Notification = require('../models/Notification');
const { getActiveRoleForUser } = require('../utils/notificationService');

/**
 * GET /api/notifications
 * Fetch paginated notifications for the authenticated user's active role.
 * Query params: page (default 1), limit (default 8, max 50), unreadOnly ('true')
 */
exports.getMyNotifications = async (req, res) => {
    try {
        const activeRole = getActiveRoleForUser(req.user);
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(50, Math.max(1, parseInt(req.query.limit, 10) || 8));
        const skip = (page - 1) * limit;
        const unreadOnly = req.query.unreadOnly === 'true';

        const baseFilter = {
            recipient: req.user._id,
            targetRole: activeRole,
        };

        const listFilter = unreadOnly ? { ...baseFilter, isRead: false } : baseFilter;

        const [notifications, total, unreadCount] = await Promise.all([
            Notification.find(listFilter)
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Notification.countDocuments(listFilter),
            Notification.countDocuments({ ...baseFilter, isRead: false }),
        ]);

        const totalPages = Math.max(1, Math.ceil(total / limit));

        res.status(200).json({
            notifications,
            unreadCount,
            total,
            page,
            limit,
            totalPages,
            hasMore: skip + notifications.length < total,
            role: activeRole,
        });
    } catch (err) {
        console.error('getMyNotifications error:', err.message);
        res.status(500).json({ message: 'Failed to load notifications.' });
    }
};

/**
 * GET /api/notifications/unread-count
 * Return unread notification count for the authenticated user's active role.
 */
exports.getUnreadCount = async (req, res) => {
    try {
        const activeRole = getActiveRoleForUser(req.user);
        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            targetRole: activeRole,
            isRead: false,
        });

        res.status(200).json({ unreadCount, role: activeRole });
    } catch (err) {
        console.error('getUnreadCount error:', err.message);
        res.status(500).json({ message: 'Failed to load unread count.' });
    }
};

/**
 * PATCH /api/notifications/:id/read
 * Mark a single notification as read.
 */
exports.markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid notification ID.' });
        }

        const activeRole = getActiveRoleForUser(req.user);
        const notification = await Notification.findOneAndUpdate(
            {
                _id: id,
                recipient: req.user._id,
                targetRole: activeRole,
            },
            {
                $set: { isRead: true, readAt: new Date() },
            },
            { new: true }
        ).lean();

        if (!notification) {
            return res.status(404).json({ message: 'Notification not found.' });
        }

        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            targetRole: activeRole,
            isRead: false,
        });

        res.status(200).json({ notification, unreadCount });
    } catch (err) {
        console.error('markAsRead error:', err.message);
        res.status(500).json({ message: 'Failed to mark notification as read.' });
    }
};

/**
 * PATCH /api/notifications/read-all
 * Mark all unread notifications for the user's active role as read.
 */
exports.markAllAsRead = async (req, res) => {
    try {
        const activeRole = getActiveRoleForUser(req.user);
        const result = await Notification.updateMany(
            {
                recipient: req.user._id,
                targetRole: activeRole,
                isRead: false,
            },
            {
                $set: { isRead: true, readAt: new Date() },
            }
        );

        res.status(200).json({
            updatedCount: result.modifiedCount || 0,
            unreadCount: 0,
        });
    } catch (err) {
        console.error('markAllAsRead error:', err.message);
        res.status(500).json({ message: 'Failed to mark all notifications as read.' });
    }
};

/**
 * DELETE /api/notifications/:id
 * Delete a single notification belonging to the authenticated user's active role.
 */
exports.deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: 'Invalid notification ID.' });
        }

        const activeRole = getActiveRoleForUser(req.user);
        const deleted = await Notification.findOneAndDelete({
            _id: id,
            recipient: req.user._id,
            targetRole: activeRole,
        });

        if (!deleted) {
            return res.status(404).json({ message: 'Notification not found.' });
        }

        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            targetRole: activeRole,
            isRead: false,
        });

        res.status(200).json({ message: 'Notification removed.', unreadCount });
    } catch (err) {
        console.error('deleteNotification error:', err.message);
        res.status(500).json({ message: 'Failed to delete notification.' });
    }
};
