import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../config';
import {
    FiMail,
    FiSend,
    FiCheckCircle,
    FiSlash,
    FiTrash2,
    FiSearch,
    FiRefreshCw,
    FiX,
    FiClock,
    FiUsers,
    FiUserCheck,
    FiUserX,
} from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';

export default function ManageSubscribers() {
    const [subscribers, setSubscribers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [stats, setStats] = useState({ total: 0, active: 0, unsubscribed: 0 });

    // Broadcast Modal
    const [showBroadcastModal, setShowBroadcastModal] = useState(false);
    const [broadcastForm, setBroadcastForm] = useState({ subject: '', title: '', content: '' });
    const [sendingBroadcast, setSendingBroadcast] = useState(false);

    // Delete Modal
    const [deleteId, setDeleteId] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchSubscribers();
    }, [page, statusFilter]);

    const fetchSubscribers = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: '10',
            });
            if (statusFilter !== 'all') params.append('status', statusFilter);
            if (search.trim()) params.append('search', search.trim());

            const res = await axios.get(`${API_URL}/api/newsletter/subscribers?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setSubscribers(res.data.subscribers || []);
            setTotalPages(res.data.totalPages || 1);
            if (res.data.stats) setStats(res.data.stats);
        } catch (err) {
            console.error('Failed to load subscribers:', err);
            toast.error('Failed to load subscribers.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        fetchSubscribers();
    };

    const handleToggleStatus = async (subscriber) => {
        try {
            const res = await axios.put(
                `${API_URL}/api/newsletter/subscribers/${subscriber._id}/toggle`,
                {},
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(res.data?.message || 'Status updated.');
            fetchSubscribers();
        } catch (err) {
            toast.error('Failed to update status.');
        }
    };

    const handleDelete = async (id) => {
        setDeleting(true);
        try {
            await axios.delete(`${API_URL}/api/newsletter/subscribers/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            toast.success('Subscriber deleted successfully.');
            setDeleteId(null);
            fetchSubscribers();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete subscriber.');
        } finally {
            setDeleting(false);
        }
    };

    const handleSendBroadcast = async (e) => {
        e.preventDefault();
        if (!broadcastForm.subject.trim() || !broadcastForm.content.trim()) {
            toast.error('Subject and message content are required.');
            return;
        }

        setSendingBroadcast(true);
        try {
            const res = await axios.post(
                `${API_URL}/api/newsletter/broadcast`,
                broadcastForm,
                { headers: { Authorization: `Bearer ${token}` } }
            );
            toast.success(res.data?.message || 'Newsletter broadcast sent successfully!');
            setShowBroadcastModal(false);
            setBroadcastForm({ subject: '', title: '', content: '' });
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to send broadcast.');
        } finally {
            setSendingBroadcast(false);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        return new Date(dateStr).toLocaleString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
            <Toaster position="top-right" />

            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1e1e2d] tracking-tight">
                        Newsletter Subscribers
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        View newsletter signups from the website footer, manage opt-outs, and send email broadcasts.
                    </p>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-auto">
                    <button
                        onClick={fetchSubscribers}
                        className="inline-flex items-center gap-2 px-3.5 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition shadow-xs cursor-pointer"
                    >
                        <FiRefreshCw className={loading ? 'animate-spin' : ''} size={15} />
                        Refresh
                    </button>

                    <button
                        onClick={() => setShowBroadcastModal(true)}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-[#4960B2] hover:bg-[#3b4f98] text-white rounded-xl text-sm font-bold transition shadow-xs cursor-pointer"
                    >
                        <FiSend size={15} />
                        Send Newsletter Broadcast
                    </button>
                </div>
            </div>

            {/* Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#4960B2] flex items-center justify-center">
                        <FiUsers size={22} />
                    </div>
                    <div>
                        <p className="text-xs uppercase font-bold text-gray-400 tracking-wider">Total Signups</p>
                        <p className="text-2xl font-extrabold text-gray-800">{stats.total || 0}</p>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <FiUserCheck size={22} />
                    </div>
                    <div>
                        <p className="text-xs uppercase font-bold text-gray-400 tracking-wider">Active Subscribers</p>
                        <p className="text-2xl font-extrabold text-emerald-600">{stats.active || 0}</p>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gray-100 text-gray-600 flex items-center justify-center">
                        <FiUserX size={22} />
                    </div>
                    <div>
                        <p className="text-xs uppercase font-bold text-gray-400 tracking-wider">Unsubscribed</p>
                        <p className="text-2xl font-extrabold text-gray-600">{stats.unsubscribed || 0}</p>
                    </div>
                </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Status Tabs */}
                <div className="inline-flex p-1 bg-gray-100 rounded-xl gap-1">
                    {[
                        { key: 'all', label: 'All Subscribers' },
                        { key: 'subscribed', label: 'Active' },
                        { key: 'unsubscribed', label: 'Unsubscribed' },
                    ].map((tab) => (
                        <button
                            key={tab.key}
                            onClick={() => {
                                setStatusFilter(tab.key);
                                setPage(1);
                            }}
                            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                statusFilter === tab.key
                                    ? 'bg-[#4960B2] text-white shadow-xs'
                                    : 'text-gray-600 hover:text-gray-900'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Search */}
                <form onSubmit={handleSearchSubmit} className="flex gap-2 w-full md:w-80">
                    <div className="relative flex-1">
                        <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                        <input
                            type="text"
                            placeholder="Search by email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2] transition"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-[#4960B2] text-white rounded-xl text-sm font-semibold hover:bg-[#3b4f98] transition cursor-pointer"
                    >
                        Search
                    </button>
                </form>
            </div>

            {/* Table */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-xs overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm text-gray-600">
                        <thead className="bg-gray-50 border-b border-gray-100 text-xs uppercase font-bold text-gray-500 tracking-wider">
                            <tr>
                                <th className="px-6 py-4">Subscriber Email</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Subscribed At</th>
                                <th className="px-6 py-4">Unsubscribed At</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        <div className="w-6 h-6 border-2 border-[#4960B2] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                        Loading subscribers...
                                    </td>
                                </tr>
                            ) : subscribers.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        <FiMail size={32} className="mx-auto text-gray-300 mb-2" />
                                        No subscribers found.
                                    </td>
                                </tr>
                            ) : (
                                subscribers.map((sub) => (
                                    <tr key={sub._id} className="hover:bg-gray-50/70 transition">
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900 flex items-center gap-2">
                                                <FiMail className="text-[#4960B2]" size={15} />
                                                <span>{sub.email}</span>
                                            </div>
                                        </td>

                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span
                                                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                                    sub.status === 'subscribed'
                                                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                        : 'bg-gray-100 text-gray-600 border border-gray-200'
                                                }`}
                                            >
                                                {sub.status === 'subscribed' ? (
                                                    <>
                                                        <FiCheckCircle size={11} /> Active
                                                    </>
                                                ) : (
                                                    <>
                                                        <FiSlash size={11} /> Unsubscribed
                                                    </>
                                                )}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                                            <span className="flex items-center gap-1.5">
                                                <FiClock size={13} className="text-gray-400" />
                                                {formatDate(sub.subscribedAt || sub.createdAt)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                                            {sub.unsubscribedAt ? formatDate(sub.unsubscribedAt) : '—'}
                                        </td>

                                        <td className="px-6 py-4 text-right whitespace-nowrap">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleToggleStatus(sub)}
                                                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                                                        sub.status === 'subscribed'
                                                            ? 'bg-gray-100 hover:bg-gray-200 text-gray-700'
                                                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                                                    }`}
                                                    title={sub.status === 'subscribed' ? 'Manually unsubscribe user' : 'Re-subscribe user'}
                                                >
                                                    {sub.status === 'subscribed' ? 'Unsubscribe' : 'Re-subscribe'}
                                                </button>

                                                <button
                                                    onClick={() => setDeleteId(sub._id)}
                                                    className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                                    title="Delete subscriber"
                                                >
                                                    <FiTrash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="px-6 py-4 border-t border-gray-100 flex items-center justify-between">
                        <span className="text-xs text-gray-500">
                            Page {page} of {totalPages}
                        </span>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setPage((p) => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="px-3 py-1.5 bg-white border border-gray-200 rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Broadcast Modal */}
            {showBroadcastModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100">
                        {/* Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#4960B2] flex items-center justify-center">
                                    <FiSend size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">Send Newsletter Broadcast</h3>
                                    <p className="text-xs text-gray-500">
                                        Deliver an email update to all <strong>{stats.active || 0}</strong> active subscribers.
                                    </p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowBroadcastModal(false)}
                                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSendBroadcast} className="p-6 space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Email Subject Line *
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. 🏡 Hot New Listings This Week in Mohali & Chandigarh"
                                    value={broadcastForm.subject}
                                    onChange={(e) => setBroadcastForm({ ...broadcastForm, subject: e.target.value })}
                                    required
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                                    disabled={sendingBroadcast}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Email Header Title <span className="text-gray-400 font-normal lowercase">(optional)</span>
                                </label>
                                <input
                                    type="text"
                                    placeholder="e.g. Exclusive Property Picks & Price Reductions"
                                    value={broadcastForm.title}
                                    onChange={(e) => setBroadcastForm({ ...broadcastForm, title: e.target.value })}
                                    className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                                    disabled={sendingBroadcast}
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">
                                    Newsletter Message Content *
                                </label>
                                <textarea
                                    rows={8}
                                    placeholder="Write your newsletter update here. Supports paragraphs, bullet points, and pricing updates..."
                                    value={broadcastForm.content}
                                    onChange={(e) => setBroadcastForm({ ...broadcastForm, content: e.target.value })}
                                    required
                                    className="w-full border border-gray-200 rounded-xl p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2] resize-none"
                                    disabled={sendingBroadcast}
                                />
                            </div>

                            <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-[#1e3a8a] leading-relaxed">
                                ℹ️ <strong>Unsubscribe Guarantee:</strong> An automatic, personalized unsubscribe link will be included at the bottom of every sent email to ensure full compliance.
                            </div>

                            <div className="flex justify-end gap-3 pt-3">
                                <button
                                    type="button"
                                    onClick={() => setShowBroadcastModal(false)}
                                    className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={sendingBroadcast || stats.active === 0}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#4960B2] hover:bg-[#3b4f98] disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                                >
                                    {sendingBroadcast ? (
                                        <>
                                            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Broadcasting...
                                        </>
                                    ) : (
                                        <>
                                            <FiSend size={14} />
                                            Send to {stats.active || 0} Subscribers
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
                        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                            <FiTrash2 size={24} />
                        </div>
                        <div className="text-center">
                            <h4 className="text-base font-bold text-gray-900">Delete Subscriber?</h4>
                            <p className="text-xs text-gray-500 mt-1">
                                This subscriber will be permanently deleted from the newsletter list.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteId(null)}
                                className="flex-1 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteId)}
                                disabled={deleting}
                                className="flex-1 py-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-xl text-xs font-bold cursor-pointer transition"
                            >
                                {deleting ? 'Deleting...' : 'Delete'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
