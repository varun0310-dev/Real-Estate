import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { API_URL } from '../../config';
import { FiLock, FiEye, FiEyeOff, FiCheckCircle, FiArrowLeft } from 'react-icons/fi';

export default function ResetPasswordForm() {
    const { token } = useParams();
    const navigate = useNavigate();

    const [newPassword, setNewPassword]         = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showNew, setShowNew]                 = useState(false);
    const [showConfirm, setShowConfirm]         = useState(false);
    const [error, setError]                     = useState('');
    const [success, setSuccess]                 = useState('');
    const [loading, setLoading]                 = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!newPassword || newPassword.length < 6) {
            setError('Password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        setLoading(true);
        try {
            const res = await axios.post(`${API_URL}/api/auth/reset-password/${token}`, { newPassword });
            setSuccess(res.data.message || 'Password reset successfully!');
            setTimeout(() => navigate('/login'), 2500);
        } catch (err) {
            setError(err.response?.data?.message || 'Invalid or expired reset link. Please request a new one.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-[#f0f4ff] to-[#e8edf8] flex items-center justify-center px-4 py-16">
            <div className="w-full max-w-md">
                <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
                    {/* Accent bar */}
                    <div className="h-1.5 bg-gradient-to-r from-[#4960B2] to-blue-400" />

                    <div className="px-8 py-10">
                        {/* Icon */}
                        <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center mb-6 mx-auto">
                            <FiLock className="text-[#4960B2]" size={28} />
                        </div>

                        <h2 className="text-2xl font-extrabold text-[#1e1e2d] text-center mb-1">Set New Password</h2>
                        <p className="text-sm text-gray-500 text-center mb-8">
                            Create a strong password for your account.
                        </p>

                        {/* Success */}
                        {success ? (
                            <div className="text-center space-y-4">
                                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mx-auto">
                                    <FiCheckCircle className="text-green-500" size={32} />
                                </div>
                                <p className="text-green-700 font-semibold text-sm bg-green-50 border border-green-200 rounded-xl px-4 py-3">
                                    {success}
                                </p>
                                <p className="text-xs text-gray-400">Redirecting you to login...</p>
                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Error */}
                                {error && (
                                    <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">
                                        {error}
                                    </div>
                                )}

                                {/* New Password */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                        New Password
                                    </label>
                                    <div className="relative">
                                        <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input
                                            type={showNew ? 'text' : 'password'}
                                            placeholder="Min. 6 characters"
                                            autoComplete="new-password"
                                            className="w-full pl-10 pr-11 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#4960B2] focus:border-transparent transition"
                                            value={newPassword}
                                            onChange={(e) => setNewPassword(e.target.value)}
                                            disabled={loading}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowNew(!showNew)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                                        >
                                            {showNew ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                        </button>
                                    </div>
                                </div>

                                {/* Confirm Password */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                                        Confirm Password
                                    </label>
                                    <div className="relative">
                                        <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
                                        <input
                                            type={showConfirm ? 'text' : 'password'}
                                            placeholder="Re-enter your password"
                                            autoComplete="new-password"
                                            className={`w-full pl-10 pr-11 py-3 border rounded-xl text-sm focus:outline-none focus:ring-2 transition focus:border-transparent ${
                                                confirmPassword && confirmPassword !== newPassword
                                                    ? 'border-red-300 focus:ring-red-300'
                                                    : confirmPassword && confirmPassword === newPassword
                                                    ? 'border-green-300 focus:ring-green-300'
                                                    : 'border-gray-200 focus:ring-[#4960B2]'
                                            }`}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            disabled={loading}
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirm(!showConfirm)}
                                            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                                        >
                                            {showConfirm ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                                        </button>
                                    </div>
                                    {confirmPassword && confirmPassword !== newPassword && (
                                        <p className="text-red-500 text-xs mt-1">Passwords do not match</p>
                                    )}
                                    {confirmPassword && confirmPassword === newPassword && (
                                        <p className="text-green-500 text-xs mt-1 flex items-center gap-1">
                                            <FiCheckCircle size={11} /> Passwords match
                                        </p>
                                    )}
                                </div>

                                {/* Submit */}
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="w-full bg-[#4960B2] hover:bg-[#3b4f98] disabled:bg-[#4960B2]/60 disabled:cursor-not-allowed text-white font-bold py-3 rounded-xl transition flex items-center justify-center gap-2 cursor-pointer text-sm mt-2"
                                >
                                    {loading ? (
                                        <>
                                            <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                                            </svg>
                                            Resetting Password...
                                        </>
                                    ) : (
                                        <>
                                            <FiLock size={15} /> Reset Password
                                        </>
                                    )}
                                </button>
                            </form>
                        )}

                        <div className="mt-8 text-center">
                            <a href="/login" className="text-sm text-[#4960B2] font-semibold hover:underline flex items-center justify-center gap-1.5">
                                <FiArrowLeft size={14} /> Back to Login
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
