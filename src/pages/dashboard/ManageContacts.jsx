import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { API_URL } from '../../config';
import {
    FiMail,
    FiPhone,
    FiClock,
    FiCheckCircle,
    FiAlertCircle,
    FiSearch,
    FiCornerDownRight,
    FiTrash2,
    FiX,
    FiSend,
    FiUser,
    FiMessageSquare,
    FiRefreshCw,
} from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';

export default function ManageContacts() {
    const [contacts, setContacts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [stats, setStats] = useState({ total: 0, pending: 0, replied: 0 });

    // Modals
    const [activeContact, setActiveContact] = useState(null);
    const [replyText, setReplyText] = useState('');
    const [sendingReply, setSendingReply] = useState(false);
    const [deleteConfirmId, setDeleteConfirmId] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const token = localStorage.getItem('token');

    useEffect(() => {
        fetchContacts();
    }, [page, statusFilter]);

    const fetchContacts = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({
                page: page.toString(),
                limit: '10',
            });
            if (statusFilter !== 'all') params.append('status', statusFilter);
            if (search.trim()) params.append('search', search.trim());

            const res = await axios.get(`${API_URL}/api/contact?${params.toString()}`, {
                headers: { Authorization: `Bearer ${token}` },
            });

            setContacts(res.data.contacts || []);
            setTotalPages(res.data.totalPages || 1);
            if (res.data.stats) setStats(res.data.stats);
        } catch (err) {
            console.error('Failed to load contacts:', err);
            toast.error('Failed to load contact inquiries.');
        } finally {
            setLoading(false);
        }
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        setPage(1);
        fetchContacts();
    };

    const openReplyModal = (contact) => {
        setActiveContact(contact);
        setReplyText('');
    };

    const handleSendReply = async (e) => {
        e.preventDefault();
        if (!replyText.trim()) {
            toast.error('Please enter a reply message.');
            return;
        }

        setSendingReply(true);
        try {
            const res = await axios.post(
                `${API_URL}/api/contact/${activeContact._id}/reply`,
                { replyMessage: replyText.trim() },
                { headers: { Authorization: `Bearer ${token}` } }
            );

            toast.success(res.data?.message || 'Reply sent successfully!');

            // Update local state with the returned updated contact
            if (res.data?.contact) {
                setContacts((prev) =>
                    prev.map((c) => (c._id === activeContact._id ? res.data.contact : c))
                );
                setActiveContact(res.data.contact);
            }

            setReplyText('');
            // Refresh stats in background
            fetchContacts();
        } catch (err) {
            console.error('Reply failed:', err);
            toast.error(err.response?.data?.message || 'Failed to send reply.');
        } finally {
            setSendingReply(false);
        }
    };

    const handleDelete = async (id) => {
        setDeleting(true);
        try {
            await axios.delete(`${API_URL}/api/contact/${id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            toast.success('Inquiry deleted successfully.');
            setDeleteConfirmId(null);
            if (activeContact?._id === id) setActiveContact(null);
            fetchContacts();
        } catch (err) {
            toast.error(err.response?.data?.message || 'Failed to delete inquiry.');
        } finally {
            setDeleting(false);
        }
    };

    const formatDate = (dateStr) => {
        if (!dateStr) return '—';
        const d = new Date(dateStr);
        return d.toLocaleString('en-IN', {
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
                        Contact Us Inquiries
                    </h1>
                    <p className="text-sm text-gray-500 mt-1">
                        View messages from website visitors, send replies, and track conversation history.
                    </p>
                </div>

                <button
                    onClick={fetchContacts}
                    className="self-start sm:self-auto inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-50 transition shadow-xs cursor-pointer"
                >
                    <FiRefreshCw className={loading ? 'animate-spin' : ''} size={15} />
                    Refresh
                </button>
            </div>

            {/* Metric Badges */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-blue-50 text-[#4960B2] flex items-center justify-center">
                        <FiMail size={22} />
                    </div>
                    <div>
                        <p className="text-xs uppercase font-bold text-gray-400 tracking-wider">Total Inquiries</p>
                        <p className="text-2xl font-extrabold text-gray-800">{stats.total || 0}</p>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                        <FiAlertCircle size={22} />
                    </div>
                    <div>
                        <p className="text-xs uppercase font-bold text-gray-400 tracking-wider">Pending Reply</p>
                        <p className="text-2xl font-extrabold text-amber-600">{stats.pending || 0}</p>
                    </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-xs flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                        <FiCheckCircle size={22} />
                    </div>
                    <div>
                        <p className="text-xs uppercase font-bold text-gray-400 tracking-wider">Replied</p>
                        <p className="text-2xl font-extrabold text-emerald-600">{stats.replied || 0}</p>
                    </div>
                </div>
            </div>

            {/* Filter and Search Bar */}
            <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Status Tabs */}
                <div className="inline-flex p-1 bg-gray-100 rounded-xl gap-1">
                    {[
                        { key: 'all', label: 'All Inquiries' },
                        { key: 'pending', label: 'Pending' },
                        { key: 'replied', label: 'Replied' },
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
                            placeholder="Search by name, email..."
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
                                <th className="px-6 py-4">Sender Details</th>
                                <th className="px-6 py-4">Message</th>
                                <th className="px-6 py-4">Received At</th>
                                <th className="px-6 py-4">Status & History</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        <div className="w-6 h-6 border-2 border-[#4960B2] border-t-transparent rounded-full animate-spin mx-auto mb-2" />
                                        Loading inquiries...
                                    </td>
                                </tr>
                            ) : contacts.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400">
                                        <FiMail size={32} className="mx-auto text-gray-300 mb-2" />
                                        No contact inquiries found.
                                    </td>
                                </tr>
                            ) : (
                                contacts.map((c) => (
                                    <tr key={c._id} className="hover:bg-gray-50/70 transition">
                                        {/* Sender Details */}
                                        <td className="px-6 py-4">
                                            <div className="font-bold text-gray-900">{c.name}</div>
                                            <div className="text-xs text-gray-500 mt-0.5">
                                                <a
                                                    href={`mailto:${c.email}`}
                                                    className="hover:text-[#4960B2] transition flex items-center gap-1"
                                                >
                                                    <FiMail size={12} />
                                                    {c.email}
                                                </a>
                                            </div>
                                            {c.phone && (
                                                <div className="text-xs text-gray-500 mt-0.5">
                                                    <a
                                                        href={`tel:${c.phone.replace(/\s+/g, '')}`}
                                                        className="hover:text-[#4960B2] transition flex items-center gap-1"
                                                    >
                                                        <FiPhone size={12} />
                                                        {c.phone}
                                                    </a>
                                                </div>
                                            )}
                                        </td>

                                        {/* Message Preview */}
                                        <td className="px-6 py-4 max-w-xs">
                                            <p className="line-clamp-2 text-gray-700 text-xs leading-relaxed">
                                                {c.message}
                                            </p>
                                        </td>

                                        {/* Received At */}
                                        <td className="px-6 py-4 text-xs text-gray-500 whitespace-nowrap">
                                            <span className="flex items-center gap-1.5">
                                                <FiClock size={13} className="text-gray-400" />
                                                {formatDate(c.createdAt)}
                                            </span>
                                        </td>

                                        {/* Status & Reply Count */}
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex flex-col gap-1 items-start">
                                                <span
                                                    className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                                        c.status === 'replied'
                                                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                                                    }`}
                                                >
                                                    {c.status === 'replied' ? (
                                                        <>
                                                            <FiCheckCircle size={11} /> Replied
                                                        </>
                                                    ) : (
                                                        <>
                                                            <FiAlertCircle size={11} /> Pending
                                                        </>
                                                    )}
                                                </span>

                                                {c.replies && c.replies.length > 0 && (
                                                    <span className="text-[11px] text-[#4960B2] font-semibold flex items-center gap-1">
                                                        <FiCornerDownRight size={11} />
                                                        {c.replies.length} {c.replies.length === 1 ? 'reply' : 'replies'}
                                                    </span>
                                                )}
                                            </div>
                                        </td>

                                        {/* Actions */}
                                        <td className="px-6 py-4 text-right whitespace-nowrap">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => openReplyModal(c)}
                                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#4960B2] hover:bg-[#3b4f98] text-white rounded-lg text-xs font-bold transition cursor-pointer shadow-xs"
                                                >
                                                    <FiSend size={12} />
                                                    {c.replies && c.replies.length > 0 ? 'Reply / History' : 'Reply'}
                                                </button>

                                                <button
                                                    onClick={() => setDeleteConfirmId(c._id)}
                                                    className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition cursor-pointer"
                                                    title="Delete"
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

            {/* Reply & History Modal */}
            {activeContact && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl border border-gray-100">
                        {/* Modal Header */}
                        <div className="p-6 border-b border-gray-100 flex items-center justify-between sticky top-0 bg-white z-10">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-blue-50 text-[#4960B2] flex items-center justify-center">
                                    <FiMessageSquare size={20} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">
                                        Inquiry from {activeContact.name}
                                    </h3>
                                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                                        <span>{activeContact.email}</span>
                                        {activeContact.phone && <span>• {activeContact.phone}</span>}
                                        <span>• {formatDate(activeContact.createdAt)}</span>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setActiveContact(null)}
                                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition cursor-pointer"
                            >
                                <FiX size={20} />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-6">
                            {/* Original Message */}
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">
                                    Original Inquiry Message
                                </label>
                                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                                    {activeContact.message}
                                </div>
                            </div>

                            {/* Previous Replies History */}
                            {activeContact.replies && activeContact.replies.length > 0 && (
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <label className="text-xs font-bold text-[#4960B2] uppercase tracking-wider block">
                                            Reply History ({activeContact.replies.length})
                                        </label>
                                        <span className="text-[11px] text-gray-400">
                                            Chronological history
                                        </span>
                                    </div>

                                    <div className="space-y-3">
                                        {activeContact.replies.map((r, idx) => (
                                            <div
                                                key={r._id || idx}
                                                className="bg-blue-50/60 border border-blue-100 rounded-xl p-4 relative"
                                            >
                                                <div className="flex items-center justify-between text-xs text-[#4960B2] font-semibold mb-1.5">
                                                    <span className="flex items-center gap-1.5">
                                                        <FiUser size={12} />
                                                        {r.repliedByName || 'Super Admin'}
                                                    </span>
                                                    <span className="text-gray-400 font-normal">
                                                        {formatDate(r.repliedAt)}
                                                    </span>
                                                </div>
                                                <p className="text-sm text-gray-800 leading-relaxed whitespace-pre-wrap">
                                                    {r.replyMessage}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Reply Input Form */}
                            <form onSubmit={handleSendReply} className="space-y-3 pt-2 border-t border-gray-100">
                                <label className="text-xs font-bold text-gray-700 uppercase tracking-wider block">
                                    Compose Reply <span className="text-gray-400 font-normal lowercase">(will be sent to {activeContact.email})</span>
                                </label>
                                <textarea
                                    rows={4}
                                    placeholder="Type your response here..."
                                    value={replyText}
                                    onChange={(e) => setReplyText(e.target.value)}
                                    className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2] transition resize-none"
                                    disabled={sendingReply}
                                />

                                <div className="flex justify-end gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={() => setActiveContact(null)}
                                        className="px-4 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
                                    >
                                        Close
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={sendingReply}
                                        className="inline-flex items-center gap-2 px-5 py-2 bg-[#4960B2] hover:bg-[#3b4f98] disabled:bg-[#4960B2]/60 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition shadow-xs cursor-pointer"
                                    >
                                        {sendingReply ? (
                                            <>
                                                <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                                Sending Email...
                                            </>
                                        ) : (
                                            <>
                                                <FiSend size={13} />
                                                Send Reply to User
                                            </>
                                        )}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirmId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
                    <div className="bg-white rounded-2xl max-w-sm w-full p-6 space-y-4 shadow-xl">
                        <div className="w-12 h-12 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                            <FiTrash2 size={24} />
                        </div>
                        <div className="text-center">
                            <h4 className="text-base font-bold text-gray-900">Delete Inquiry?</h4>
                            <p className="text-xs text-gray-500 mt-1">
                                This action cannot be undone. All reply history for this message will also be removed.
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="flex-1 py-2 border border-gray-200 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-50 cursor-pointer"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => handleDelete(deleteConfirmId)}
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
