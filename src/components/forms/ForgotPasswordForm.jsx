import { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../../config';
import { FiMail, FiArrowLeft, FiCheckCircle, FiSend } from 'react-icons/fi';

export default function ForgotPasswordForm() {
    const [email, setEmail]       = useState('');
    const [error, setError]       = useState('');
    const [success, setSuccess]   = useState('');
    const [loading, setLoading]   = useState(false);

    const validateEmail = (val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!email.trim()) {
            setError('Email address is required.');
            return;
        }
        if (!validateEmail(email)) {
            setError('Please enter a valid email address.');
            return;
        }

        setLoading(true);
        try {
            await axios.post(`${API_URL}/api/auth/forgot-password`, { email });
            setSuccess('Reset link sent! Check your inbox (and spam folder).');
            setEmail(''); // reset form
        } catch (err) {
            const msg = err.response?.data?.message || 'Something went wrong. Please try again.';
            setError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#f0f4ff] to-[#e8edf8] flex items-center justify-center px-4 py-16">
            <div className="w-full max-w-md">
                {/* Card */}
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Top accent bar */}
                    <div className="h-1.5 bg-gradient-to-r from-[#4960B2] to-blue-400" />

                    <div className="px-8 py-10">
                        {/* Icon */}
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                            <FiMail className="text-[#4960B2]" size={28} />
                        </div>

                        <h2 className="text-2xl font-extrabold text-[#1e1e2d] text-center mb-1">Forgot Password?</h2>
                        <p className="text-sm text-gray-500 text-center mb-8">
                            Enter your registered email and we'll send you a secure reset link.
                        </p>

                        {/* Success State */}
                        {success ? (
                            <div className="text-center space-y-4">
                                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                                    <FiCheckCircle className="text-green-500" size={32} />
                                </div>
                                <p className="text-green-700 font-semibold text-sm bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                                    {success}
                                </p>
                                <p className="text-xs text-gray-400">
                                    Didn't receive it? Check your spam folder or{' '}
                                    <button
                                        onClick={() => setSuccess('')}
                                        className="text-[#4960B2] font-semibold hover:underline cursor-pointer"
                                    >
                                        try again
                                    </button>.
                                </p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Error */}
                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
                                        {error}
                                    </div>
                                )}

                                {/* Email field */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                        Email Address
                                    </label>
                                    <div className="relative">
                                        <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input
                                            type="email"
                                            placeholder="you@example.com"
                                            autoComplete="email"
                                            className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2] focus:border-transparent transition"
                                            value={email}
                                            onChange={(e) => setEmail(e.target.value)}
                                            disabled={loading}
                                        />
                                    </div>
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#4960B2] hover:bg-[#3b4f98] disabled:bg-[#4960B2]/60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer text-sm"
                                >
                                    {loading ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                                            </svg>
                                            Sending Reset Link...
                                        </>
                                    ) : (
                                        <>
                                            <FiSend size={15} /> Send Reset Link
                                        </>
                                    )}
                                </button>
                            </form>
                        )}

                        {/* Back to login */}
                        <div className="mt-8 text-center">
                            <Link to="/login" className="text-sm text-[#4960B2] font-semibold hover:underline flex items-center justify-center gap-1.5">
                                <FiArrowLeft size={14} /> Back to Login
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
