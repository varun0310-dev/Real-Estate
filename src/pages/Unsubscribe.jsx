import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../config';
import { FiCheckCircle, FiAlertCircle, FiMail, FiArrowLeft, FiSlash } from 'react-icons/fi';

export default function Unsubscribe() {
    const [searchParams] = useSearchParams();
    const token = searchParams.get('token');

    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [verifying, setVerifying] = useState(!!token);
    const [status, setStatus] = useState('idle'); // 'idle' | 'success' | 'error'
    const [message, setMessage] = useState('');
    const [subscriberEmail, setSubscriberEmail] = useState('');

    useEffect(() => {
        if (token) {
            verifyToken(token);
        }
    }, [token]);

    const verifyToken = async (tok) => {
        setVerifying(true);
        try {
            const res = await axios.get(`${API_URL}/api/newsletter/verify?token=${tok}`);
            setSubscriberEmail(res.data?.email || '');
            if (res.data?.status === 'unsubscribed') {
                setStatus('success');
                setMessage('You are already unsubscribed from our newsletter.');
            }
        } catch (err) {
            setStatus('error');
            setMessage('This unsubscribe link is invalid or has expired.');
        } finally {
            setVerifying(false);
        }
    };

    const handleConfirmUnsubscribe = async (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        setMessage('');

        try {
            const payload = token ? { token } : { email: email.trim().toLowerCase() };
            const res = await axios.post(`${API_URL}/api/newsletter/unsubscribe`, payload);
            setStatus('success');
            setMessage(res.data?.message || 'You have been successfully unsubscribed.');
        } catch (err) {
            setStatus('error');
            setMessage(err.response?.data?.message || 'Failed to unsubscribe. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleResubscribe = async () => {
        const targetEmail = subscriberEmail || email;
        if (!targetEmail) return;

        setLoading(true);
        try {
            const res = await axios.post(`${API_URL}/api/newsletter/subscribe`, { email: targetEmail });
            setStatus('success');
            setMessage(res.data?.message || 'Welcome back! You have been re-subscribed.');
        } catch (err) {
            setStatus('error');
            setMessage(err.response?.data?.message || 'Failed to re-subscribe.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-[80vh] bg-gradient-to-br from-[#f8fafc] to-[#edf2f7] flex items-center justify-center px-4 py-16">
            <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden">
                {/* Header Banner */}
                <div className="bg-[#4960B2] text-white p-6 text-center">
                    <div className="w-12 h-12 bg-white/15 rounded-2xl flex items-center justify-center mx-auto mb-3">
                        <FiSlash size={22} className="text-white" />
                    </div>
                    <h1 className="text-xl font-extrabold tracking-tight">Newsletter Preferences</h1>
                    <p className="text-xs text-blue-100 mt-1">Manage your Reliable Authentication email updates</p>
                </div>

                <div className="p-6 sm:p-8">
                    {verifying ? (
                        <div className="py-12 text-center text-gray-500">
                            <div className="w-8 h-8 border-3 border-[#4960B2] border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                            <p className="text-sm">Verifying subscription...</p>
                        </div>
                    ) : status === 'success' ? (
                        <div className="text-center space-y-4 py-4">
                            <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                                <FiCheckCircle size={30} />
                            </div>
                            <h2 className="text-lg font-bold text-gray-900">Unsubscribed</h2>
                            <p className="text-sm text-gray-600 leading-relaxed">{message}</p>
                            <p className="text-xs text-gray-400">
                                You will no longer receive marketing, alert, or newsletter emails.
                            </p>

                            <div className="pt-4 flex flex-col gap-2">
                                <button
                                    onClick={handleResubscribe}
                                    disabled={loading}
                                    className="w-full py-2.5 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold transition cursor-pointer"
                                >
                                    {loading ? 'Re-subscribing...' : 'Changed your mind? Re-subscribe'}
                                </button>
                                <Link
                                    to="/"
                                    className="w-full py-2.5 bg-[#4960B2] hover:bg-[#3b4f98] text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5"
                                >
                                    <FiArrowLeft size={14} /> Back to Homepage
                                </Link>
                            </div>
                        </div>
                    ) : (
                        <form onSubmit={handleConfirmUnsubscribe} className="space-y-5">
                            {status === 'error' && (
                                <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs flex items-start gap-2">
                                    <FiAlertCircle size={16} className="mt-0.5 shrink-0" />
                                    <span>{message}</span>
                                </div>
                            )}

                            {subscriberEmail ? (
                                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4 text-center">
                                    <span className="text-xs text-gray-500 block mb-1">Unsubscribe email:</span>
                                    <span className="text-sm font-bold text-gray-800">{subscriberEmail}</span>
                                </div>
                            ) : (
                                <div>
                                    <label className="block text-xs font-bold text-gray-700 mb-1.5 uppercase tracking-wider">
                                        Enter your email address
                                    </label>
                                    <div className="relative">
                                        <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input
                                            type="email"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            placeholder="name@example.com"
                                            required
                                            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                                        />
                                    </div>
                                </div>
                            )}

                            <p className="text-xs text-gray-500 leading-relaxed text-center">
                                Are you sure you want to stop receiving property market updates and exclusive alerts from Reliable Authentication?
                            </p>

                            <button
                                type="submit"
                                disabled={loading}
                                className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white rounded-xl text-sm font-bold transition shadow-xs cursor-pointer flex items-center justify-center gap-2"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        <span>Unsubscribing...</span>
                                    </>
                                ) : (
                                    'Confirm Unsubscribe'
                                )}
                            </button>

                            <div className="text-center pt-2">
                                <Link to="/" className="text-xs text-gray-500 hover:text-gray-700 font-semibold inline-flex items-center gap-1">
                                    <FiArrowLeft size={12} /> Return to Home
                                </Link>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
}
