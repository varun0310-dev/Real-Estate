import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
    FiBell,
    FiCheck,
    FiCheckCircle,
    FiMessageSquare,
    FiHome,
    FiHeart,
    FiCreditCard,
    FiTag,
    FiUsers,
    FiMail,
    FiBookOpen,
    FiAlertCircle,
    FiX,
    FiLoader,
} from 'react-icons/fi';
import { API_URL } from '../../config';
import socketService from '../../services/socket';

const PAGE_SIZE = 8;

const ROLE_LABELS = {
    buyer: 'Buyer',
    seller: 'Seller',
    superadmin: 'Superadmin',
};

const formatRelativeTime = (dateValue) => {
    if (!dateValue) return '';
    const date = new Date(dateValue);
    const diffSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
    if (diffSeconds < 60) return 'Just now';
    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours}h ago`;
    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

const getNotificationMeta = (type) => {
    switch (type) {
        case 'new_message':
        case 'new_inquiry':
            return {
                icon: <FiMessageSquare size={15} />,
                badgeClass: 'bg-blue-50 text-blue-600',
            };
        case 'property_status':
        case 'property_pending':
        case 'new_listing':
        case 'favorite_property_updated':
            return {
                icon: <FiHome size={15} />,
                badgeClass: 'bg-indigo-50 text-[#4960B2]',
            };
        case 'property_deleted':
        case 'favorite_property_removed':
            return {
                icon: <FiAlertCircle size={15} />,
                badgeClass: 'bg-rose-50 text-rose-600',
            };
        case 'property_favorited':
            return {
                icon: <FiHeart size={15} />,
                badgeClass: 'bg-pink-50 text-pink-600',
            };
        case 'subscription_activated':
        case 'payment_received':
            return {
                icon: <FiCreditCard size={15} />,
                badgeClass: 'bg-emerald-50 text-emerald-600',
            };
        case 'payment_failed':
        case 'subscription_expired':
            return {
                icon: <FiCreditCard size={15} />,
                badgeClass: 'bg-amber-50 text-amber-600',
            };
        case 'coupon_assigned':
        case 'coupon_used':
            return {
                icon: <FiTag size={15} />,
                badgeClass: 'bg-purple-50 text-purple-600',
            };
        case 'new_contact':
        case 'new_subscriber':
            return {
                icon: <FiMail size={15} />,
                badgeClass: 'bg-teal-50 text-teal-600',
            };
        case 'new_user':
        case 'role_switched':
        case 'account_update':
            return {
                icon: <FiUsers size={15} />,
                badgeClass: 'bg-slate-100 text-slate-700',
            };
        case 'blog_published':
            return {
                icon: <FiBookOpen size={15} />,
                badgeClass: 'bg-sky-50 text-sky-600',
            };
        default:
            return {
                icon: <FiBell size={15} />,
                badgeClass: 'bg-amber-50 text-[#f6a72d]',
            };
    }
};

const NotificationBell = ({ profile }) => {
    const navigate = useNavigate();
    const containerRef = useRef(null);
    const listRef = useRef(null);
    const seenIdsRef = useRef(new Set());

    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [activeFilter, setActiveFilter] = useState('all'); // 'all' | 'unread'
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const [markingAll, setMarkingAll] = useState(false);

    const activeRole =
        profile?.userType === 'superadmin' || profile?.role === 'superadmin'
            ? 'superadmin'
            : profile?.userType || '';

    const fetchUnreadCount = useCallback(async () => {
        const token = localStorage.getItem('token');
        if (!token) return;
        try {
            const res = await axios.get(`${API_URL}/api/notifications/unread-count`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setUnreadCount(res.data?.unreadCount || 0);
        } catch (err) {
            console.error('Failed to fetch unread notifications count:', err);
        }
    }, []);

    const fetchNotificationsPage = useCallback(
        async ({ targetPage = 1, append = false, filterMode = activeFilter } = {}) => {
            const token = localStorage.getItem('token');
            if (!token) return;

            if (append) {
                setLoadingMore(true);
            } else {
                setLoading(true);
            }

            try {
                const params = {
                    page: targetPage,
                    limit: PAGE_SIZE,
                };
                if (filterMode === 'unread') {
                    params.unreadOnly = 'true';
                }

                const res = await axios.get(`${API_URL}/api/notifications`, {
                    params,
                    headers: { Authorization: `Bearer ${token}` },
                });

                const incoming = Array.isArray(res.data?.notifications) ? res.data.notifications : [];
                setUnreadCount(res.data?.unreadCount ?? 0);
                setHasMore(Boolean(res.data?.hasMore));
                setPage(res.data?.page || targetPage);

                if (!append) {
                    seenIdsRef.current = new Set(incoming.map((item) => item._id));
                    setNotifications(incoming);
                } else {
                    setNotifications((prev) => {
                        const seen = new Set(prev.map((n) => n._id));
                        const next = [...prev];
                        for (const item of incoming) {
                            seenIdsRef.current.add(item._id);
                            if (!seen.has(item._id)) {
                                seen.add(item._id);
                                next.push(item);
                            }
                        }
                        return next;
                    });
                }
            } catch (err) {
                console.error('Failed to fetch notifications:', err);
            } finally {
                setLoading(false);
                setLoadingMore(false);
            }
        },
        [activeFilter]
    );

    // Refresh unread count when component mounts or active role changes
    useEffect(() => {
        seenIdsRef.current = new Set();
        setNotifications([]);
        setPage(1);
        setHasMore(false);
        fetchUnreadCount();
    }, [activeRole, fetchUnreadCount]);

    // Real-time Socket.IO listener for incoming notifications
    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) return;

        const socket = socketService.connect(token);
        if (!socket) return;

        const handleNewNotification = (incoming) => {
            if (!incoming || !incoming._id) return;
            if (activeRole && incoming.targetRole && incoming.targetRole !== activeRole) {
                return;
            }
            if (seenIdsRef.current.has(incoming._id)) {
                return;
            }
            seenIdsRef.current.add(incoming._id);

            if (!incoming.isRead) {
                setUnreadCount((count) => count + 1);
            }

            if (activeFilter === 'unread' && incoming.isRead) {
                return;
            }

            setNotifications((prev) => {
                if (prev.some((n) => n._id === incoming._id)) return prev;
                return [incoming, ...prev];
            });
        };

        socket.on('new_notification', handleNewNotification);
        return () => {
            socket.off('new_notification', handleNewNotification);
        };
    }, [activeRole, activeFilter]);

    // Close popup on outside click or Escape key
    useEffect(() => {
        if (!isOpen) return;

        const handleClickOutside = (event) => {
            if (containerRef.current && !containerRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        };

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen]);

    const handleTogglePopup = () => {
        const nextOpen = !isOpen;
        setIsOpen(nextOpen);
        if (nextOpen) {
            fetchNotificationsPage({ targetPage: 1, append: false, filterMode: activeFilter });
        }
    };

    const handleFilterChange = (nextFilter) => {
        if (nextFilter === activeFilter) return;
        setActiveFilter(nextFilter);
        setPage(1);
        if (listRef.current) {
            listRef.current.scrollTop = 0;
        }
        fetchNotificationsPage({ targetPage: 1, append: false, filterMode: nextFilter });
    };

    const handleScroll = (e) => {
        if (!hasMore || loading || loadingMore) return;
        const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
        if (scrollHeight - scrollTop - clientHeight <= 48) {
            fetchNotificationsPage({ targetPage: page + 1, append: true, filterMode: activeFilter });
        }
    };

    const handleNotificationClick = async (item) => {
        const token = localStorage.getItem('token');

        if (!item.isRead && token) {
            // Optimistic update
            setNotifications((prev) => {
                if (activeFilter === 'unread') {
                    return prev.filter((n) => n._id !== item._id);
                }
                return prev.map((n) => (n._id === item._id ? { ...n, isRead: true } : n));
            });
            setUnreadCount((count) => Math.max(0, count - 1));

            try {
                const res = await axios.patch(
                    `${API_URL}/api/notifications/${item._id}/read`,
                    {},
                    { headers: { Authorization: `Bearer ${token}` } }
                );
                if (typeof res.data?.unreadCount === 'number') {
                    setUnreadCount(res.data.unreadCount);
                }
            } catch (err) {
                console.error('Failed to mark notification as read:', err);
            }
        }

        if (item.link) {
            setIsOpen(false);
            navigate(item.link);
        }
    };

    const handleMarkAllAsRead = async () => {
        const token = localStorage.getItem('token');
        if (!token || unreadCount === 0 || markingAll) return;

        setMarkingAll(true);
        try {
            await axios.patch(
                `${API_URL}/api/notifications/read-all`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setUnreadCount(0);
            setNotifications((prev) =>
                activeFilter === 'unread' ? [] : prev.map((n) => ({ ...n, isRead: true }))
            );
            if (activeFilter === 'unread') {
                setHasMore(false);
            }
        } catch (err) {
            console.error('Failed to mark all notifications as read:', err);
        } finally {
            setMarkingAll(false);
        }
    };

    const handleDeleteNotification = async (e, item) => {
        e.stopPropagation();
        const token = localStorage.getItem('token');
        if (!token) return;

        setNotifications((prev) => prev.filter((n) => n._id !== item._id));
        if (!item.isRead) {
            setUnreadCount((count) => Math.max(0, count - 1));
        }

        try {
            const res = await axios.delete(`${API_URL}/api/notifications/${item._id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            if (typeof res.data?.unreadCount === 'number') {
                setUnreadCount(res.data.unreadCount);
            }
        } catch (err) {
            console.error('Failed to delete notification:', err);
        }
    };

    const roleLabel = ROLE_LABELS[activeRole] || '';

    return (
        <div className="relative" ref={containerRef}>
            {/* Bell Icon Button */}
            <button
                type="button"
                onClick={handleTogglePopup}
                aria-label="Notifications"
                aria-expanded={isOpen}
                className="relative bg-[#fff7e8] hover:bg-[#ffefd1] p-2.5 rounded-full cursor-pointer transition-colors focus:outline-none focus:ring-2 focus:ring-[#f6a72d]/40"
            >
                <FiBell className="text-[#f6a72d] text-xl" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center leading-none shadow-sm ring-2 ring-white">
                        {unreadCount > 99 ? '99+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Notifications Popup */}
            {isOpen && (
                <div className="absolute right-0 mt-2.5 w-[340px] sm:w-[390px] max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                    {/* Header */}
                    <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between gap-2 bg-white">
                        <div className="flex items-center gap-2 min-w-0">
                            <h3 className="text-sm font-bold text-[#0D1C44] truncate">Notifications</h3>
                            {roleLabel && (
                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#4960B2]/10 text-[#4960B2] shrink-0">
                                    {roleLabel}
                                </span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={handleMarkAllAsRead}
                            disabled={unreadCount === 0 || markingAll}
                            className="text-xs font-semibold text-[#4960B2] hover:text-[#3b4f98] disabled:text-gray-300 disabled:cursor-not-allowed flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                        >
                            <FiCheck size={13} />
                            {markingAll ? 'Marking...' : 'Mark all read'}
                        </button>
                    </div>

                    {/* Filter Tabs */}
                    <div className="px-4 pt-2 border-b border-gray-100 flex items-center gap-4 bg-gray-50/50 text-xs font-semibold">
                        <button
                            type="button"
                            onClick={() => handleFilterChange('all')}
                            className={`pb-2 border-b-2 transition-colors cursor-pointer ${
                                activeFilter === 'all'
                                    ? 'border-[#4960B2] text-[#4960B2]'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            All
                        </button>
                        <button
                            type="button"
                            onClick={() => handleFilterChange('unread')}
                            className={`pb-2 border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                                activeFilter === 'unread'
                                    ? 'border-[#4960B2] text-[#4960B2]'
                                    : 'border-transparent text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            <span>Unread</span>
                            {unreadCount > 0 && (
                                <span className="px-1.5 py-0.2 rounded-full bg-red-100 text-red-600 text-[10px] font-bold">
                                    {unreadCount > 99 ? '99+' : unreadCount}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Scrollable Notification List (Load on Scroll) */}
                    <div
                        ref={listRef}
                        onScroll={handleScroll}
                        className="max-h-[380px] overflow-y-auto divide-y divide-gray-100"
                    >
                        {loading ? (
                            <div className="py-12 flex flex-col items-center justify-center text-gray-400 gap-2">
                                <FiLoader className="animate-spin text-xl text-[#4960B2]" />
                                <span className="text-xs font-medium">Loading notifications...</span>
                            </div>
                        ) : notifications.length === 0 ? (
                            <div className="py-12 px-6 text-center">
                                <div className="w-11 h-11 rounded-full bg-[#fff7e8] text-[#f6a72d] flex items-center justify-center mx-auto mb-3">
                                    <FiCheckCircle size={20} />
                                </div>
                                <p className="text-sm font-semibold text-gray-800">
                                    {activeFilter === 'unread' ? 'No unread notifications' : 'No notifications yet'}
                                </p>
                                <p className="text-xs text-gray-400 mt-1">
                                    {activeFilter === 'unread'
                                        ? "You're all caught up on your alerts."
                                        : 'Updates relevant to your account will appear here.'}
                                </p>
                            </div>
                        ) : (
                            <>
                                {notifications.map((item) => {
                                    const meta = getNotificationMeta(item.type);
                                    return (
                                        <div
                                            key={item._id}
                                            onClick={() => handleNotificationClick(item)}
                                            className={`group px-4 py-3 flex items-start gap-3 transition-colors cursor-pointer ${
                                                item.isRead
                                                    ? 'bg-white hover:bg-gray-50'
                                                    : 'bg-blue-50/40 hover:bg-blue-50/70'
                                            }`}
                                        >
                                            <div
                                                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${meta.badgeClass}`}
                                            >
                                                {meta.icon}
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between gap-2">
                                                    <p
                                                        className={`text-xs leading-snug truncate ${
                                                            item.isRead
                                                                ? 'font-semibold text-gray-700'
                                                                : 'font-bold text-[#0D1C44]'
                                                        }`}
                                                    >
                                                        {item.title}
                                                    </p>
                                                    <div className="flex items-center gap-1.5 shrink-0">
                                                        {!item.isRead && (
                                                            <span
                                                                className="w-2 h-2 rounded-full bg-[#4960B2]"
                                                                title="Unread"
                                                            />
                                                        )}
                                                        <button
                                                            type="button"
                                                            onClick={(e) => handleDeleteNotification(e, item)}
                                                            title="Remove notification"
                                                            className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 p-0.5 rounded transition-opacity cursor-pointer"
                                                        >
                                                            <FiX size={13} />
                                                        </button>
                                                    </div>
                                                </div>

                                                <p className="text-xs text-gray-500 mt-0.5 line-clamp-2 leading-relaxed">
                                                    {item.message}
                                                </p>

                                                <p className="text-[10px] text-gray-400 font-medium mt-1">
                                                    {formatRelativeTime(item.createdAt)}
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })}

                                {/* Pagination Footer inside scroll container */}
                                {hasMore ? (
                                    <div className="py-2.5 px-4 text-center bg-gray-50/40">
                                        {loadingMore ? (
                                            <span className="inline-flex items-center gap-1.5 text-xs text-gray-500 font-medium">
                                                <FiLoader className="animate-spin text-[#4960B2]" />
                                                Loading more...
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    fetchNotificationsPage({
                                                        targetPage: page + 1,
                                                        append: true,
                                                        filterMode: activeFilter,
                                                    })
                                                }
                                                className="text-xs font-semibold text-[#4960B2] hover:underline cursor-pointer"
                                            >
                                                Load older notifications
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <div className="py-2.5 text-center text-[11px] text-gray-400 font-medium bg-gray-50/30">
                                        You're all caught up
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default NotificationBell;
