import React, { useRef, useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import axios from 'axios';
import {
    FiEdit2,
    FiMail,
    FiUser,
    FiPhone,
    FiBriefcase,
    FiMapPin,
    FiShield,
    FiCalendar,
    FiCheckCircle,
    FiCamera,
    FiX,
    FiSave,
    FiFileText,
    FiInfo,
} from 'react-icons/fi';
import toast, { Toaster } from 'react-hot-toast';
import { API_URL } from '../../../config';

// Reusable Info Item for View Mode
const DetailCard = ({ icon: Icon, label, value, href, isBadge = false }) => {
    const isNA = !value || value === 'N/A' || value.trim() === '';
    return (
        <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs hover:border-gray-200 transition-all flex items-start gap-3.5 group">
            <div className="w-10 h-10 rounded-xl bg-blue-50/80 text-[#4960B2] flex items-center justify-center shrink-0 group-hover:bg-[#4960B2] group-hover:text-white transition-colors duration-200">
                {Icon && <Icon size={18} />}
            </div>
            <div className="min-w-0 flex-1">
                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block mb-0.5">
                    {label}
                </span>
                {isBadge ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide bg-blue-50 text-[#4960B2] border border-blue-100">
                        {value}
                    </span>
                ) : href && !isNA ? (
                    <a
                        href={href}
                        className="text-sm font-semibold text-gray-800 hover:text-[#4960B2] transition-colors truncate block"
                    >
                        {value}
                    </a>
                ) : (
                    <span className={`text-sm font-semibold truncate block ${isNA ? 'text-gray-400 italic' : 'text-gray-800'}`}>
                        {isNA ? 'Not provided' : value}
                    </span>
                )}
            </div>
        </div>
    );
};

// Reusable Form Field for Edit Mode
const FormField = ({ label, value, onChange, placeholder, disabled = false, icon: Icon, type = "text", required = false }) => (
    <div className="space-y-1.5">
        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
            {label} {required && <span className="text-red-500">*</span>}
        </label>
        <div className="relative">
            {Icon && (
                <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">
                    <Icon size={16} />
                </div>
            )}
            <input
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                disabled={disabled}
                className={`w-full rounded-xl border border-gray-200 py-2.5 text-sm transition-all focus:outline-none focus:ring-2 focus:ring-[#4960B2] focus:border-transparent ${
                    Icon ? 'pl-10 pr-4' : 'px-4'
                } ${disabled ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : 'bg-gray-50/50 hover:bg-white focus:bg-white text-gray-800'}`}
            />
        </div>
    </div>
);

const MyProfileComp = () => {
    const { setProfile: setLayoutProfile } = useOutletContext() || {};
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isEditing, setIsEditing] = useState(false);
    const [saving, setSaving] = useState(false);

    // Form fields
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        companyName: '',
        licenseNumber: '',
        address: '',
        about: '',
        userType: 'buyer',
    });

    const [imagePreview, setImagePreview] = useState(null);
    const [imageFile, setImageFile] = useState(null);
    const inputRef = useRef(null);

    const token = localStorage.getItem('token');

    // Fetch Profile on Mount
    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`${API_URL}/api/profile/me`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const userData = res.data.user || res.data;
            setProfile(userData);
            syncFormData(userData);
        } catch (err) {
            console.error('Failed to load profile:', err);
            toast.error('Failed to load profile details.');
        } finally {
            setLoading(false);
        }
    };

    const syncFormData = (data) => {
        if (!data) return;
        setFormData({
            name: data.name || '',
            email: data.email || '',
            phone: data.phone || '',
            companyName: data.companyName || '',
            licenseNumber: data.licenseNumber || '',
            address: data.address || '',
            about: data.about || '',
            userType: data.userType || 'buyer',
        });
        setImagePreview(
            data.profileImage
                ? data.profileImage.startsWith('http')
                    ? data.profileImage
                    : `${API_URL}${data.profileImage}`
                : null
        );
        setImageFile(null);
    };

    const handleImageChange = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 3 * 1024 * 1024) {
                toast.error('Image size must be under 3MB.');
                return;
            }
            setImagePreview(URL.createObjectURL(file));
            setImageFile(file);
        }
    };

    const handleRemoveImage = () => {
        setImagePreview(null);
        setImageFile(null);
        if (inputRef.current) inputRef.current.value = null;
    };

    const handleSaveProfile = async (e) => {
        e.preventDefault();
        if (!formData.name.trim()) {
            toast.error('Display Name is required.');
            return;
        }

        setSaving(true);
        try {
            const data = new FormData();
            data.append('name', formData.name.trim());
            data.append('phone', formData.phone.trim());
            data.append('companyName', formData.companyName.trim());
            data.append('licenseNumber', formData.licenseNumber.trim());
            data.append('address', formData.address.trim());
            data.append('about', formData.about.trim());

            if (profile?.userType !== 'superadmin') {
                data.append('userType', formData.userType);
            }

            if (imageFile) {
                data.append('profileImage', imageFile);
            }

            const res = await axios.put(`${API_URL}/api/profile`, data, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    Authorization: `Bearer ${token}`,
                },
            });

            if (res.status === 200 && res.data?.user) {
                setProfile(res.data.user);
                syncFormData(res.data.user);
                if (setLayoutProfile) setLayoutProfile(res.data.user);
                toast.success('Profile updated successfully!');
                setIsEditing(false);
            } else {
                toast.error('Failed to update profile.');
            }
        } catch (err) {
            console.error('Update profile error:', err);
            toast.error(err.response?.data?.message || 'Profile update failed.');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        syncFormData(profile);
        setIsEditing(false);
    };

    // Helper: generate 1-2 initials from name
    const getInitials = (nameStr) => {
        if (!nameStr) return 'U';
        const parts = nameStr.trim().split(/\s+/);
        if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
        return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
    };

    // Helper: format member since date
    const formatMemberSince = (dateStr) => {
        if (!dateStr) return 'Member';
        const d = new Date(dateStr);
        return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px] gap-3">
                <div className="w-10 h-10 border-3 border-[#4960B2] border-t-transparent rounded-full animate-spin" />
                <p className="text-sm text-gray-500 font-medium">Loading profile...</p>
            </div>
        );
    }

    if (!profile) {
        return (
            <div className="p-8 text-center bg-white rounded-2xl border border-gray-100 max-w-md mx-auto my-12">
                <p className="text-gray-500 mb-4">No profile information found.</p>
                <button
                    onClick={fetchProfile}
                    className="px-5 py-2 bg-[#4960B2] text-white rounded-xl text-xs font-bold"
                >
                    Retry
                </button>
            </div>
        );
    }

    const isSuperAdmin = profile?.userType === 'superadmin' || profile?.role === 'superadmin';
    const isSeller = profile?.userType === 'seller';
    const roleLabel = isSuperAdmin ? 'Super Admin' : isSeller ? 'Seller / Agent' : 'Buyer';

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto space-y-6">
            <Toaster position="top-right" />

            {/* Page Title */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1e1e2d] tracking-tight">
                        {isEditing ? 'Edit Profile' : 'Profile Overview'}
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-500 mt-1">
                        {isEditing
                            ? 'Update your personal details, contact information, and public bio.'
                            : 'Manage your personal identity, company details, and contact preferences.'}
                    </p>
                </div>

                {!isEditing && (
                    <button
                        onClick={() => setIsEditing(true)}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-[#4960B2] hover:bg-[#3b4f98] text-white rounded-xl text-sm font-bold shadow-xs hover:shadow-md transition-all active:scale-[0.98] cursor-pointer self-start sm:self-auto"
                    >
                        <FiEdit2 size={15} />
                        <span>Edit Profile</span>
                    </button>
                )}
            </div>

            {/* ===================== VIEW MODE ===================== */}
            {!isEditing ? (
                <div className="space-y-6">
                    {/* Hero Header Card */}
                    <div className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
                        {/* Branded Banner */}
                        <div className="h-32 sm:h-44 bg-gradient-to-r from-[#4960B2] via-[#3d54a5] to-[#1e2d5c] relative p-6 flex items-start justify-between">
                            {/* Decorative background circle */}
                            <div className="absolute right-0 top-0 w-72 h-72 bg-white/5 rounded-full blur-2xl pointer-events-none" />

                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-white/15 text-white backdrop-blur-md border border-white/20">
                                <FiShield size={12} />
                                <span>{roleLabel}</span>
                            </span>

                            {profile?.isVerified && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-200 backdrop-blur-md border border-emerald-400/30">
                                    <FiCheckCircle size={12} />
                                    <span>Verified</span>
                                </span>
                            )}
                        </div>

                        {/* Profile Identity (Cleanly placed below the banner with negative margin avatar) */}
                        <div className="px-6 sm:px-10 pb-8 pt-0">
                            <div className="flex flex-col sm:flex-row items-center sm:items-end gap-5 -mt-16 sm:-mt-20 mb-6">
                                {/* Avatar */}
                                <div className="relative group shrink-0">
                                    {imagePreview ? (
                                        <img
                                            src={imagePreview}
                                            alt={profile.name || 'User'}
                                            className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl sm:rounded-3xl object-cover border-4 border-white shadow-xl bg-white"
                                        />
                                    ) : (
                                        <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#4960B2] to-[#2d3e75] text-white flex items-center justify-center text-3xl sm:text-4xl font-black border-4 border-white shadow-xl">
                                            {getInitials(profile.name)}
                                        </div>
                                    )}
                                </div>

                                {/* User Info (Clear dark text on white background) */}
                                <div className="flex-1 text-center sm:text-left min-w-0">
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1">
                                        <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight truncate">
                                            {profile.name || 'User'}
                                        </h2>
                                        <span className="self-center sm:self-auto inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-[#4960B2] border border-blue-100">
                                            {profile.userType || 'buyer'}
                                        </span>
                                    </div>

                                    {/* Sub-line: Email & Phone */}
                                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-y-1.5 gap-x-5 text-xs sm:text-sm text-gray-500 font-medium mt-2">
                                        <a
                                            href={`mailto:${profile.email}`}
                                            className="flex items-center gap-1.5 hover:text-[#4960B2] transition truncate"
                                        >
                                            <FiMail size={14} className="text-[#4960B2] shrink-0" />
                                            <span>{profile.email}</span>
                                        </a>

                                        {profile.phone ? (
                                            <a
                                                href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                                                className="flex items-center gap-1.5 hover:text-[#4960B2] transition"
                                            >
                                                <FiPhone size={14} className="text-[#4960B2] shrink-0" />
                                                <span>{profile.phone}</span>
                                            </a>
                                        ) : (
                                            <span className="flex items-center gap-1.5 text-gray-400">
                                                <FiPhone size={14} className="shrink-0" />
                                                <span>No phone</span>
                                            </span>
                                        )}

                                        <span className="flex items-center gap-1.5 text-gray-400">
                                            <FiCalendar size={14} className="shrink-0" />
                                            <span>Member since {formatMemberSince(profile.createdAt)}</span>
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Info Cards Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 pt-6 border-t border-gray-100">
                                <DetailCard
                                    icon={FiUser}
                                    label="Full Name"
                                    value={profile.name}
                                />
                                <DetailCard
                                    icon={FiShield}
                                    label="Account Role"
                                    value={roleLabel}
                                    isBadge={true}
                                />
                                <DetailCard
                                    icon={FiMail}
                                    label="Email Address"
                                    value={profile.email}
                                    href={`mailto:${profile.email}`}
                                />
                                <DetailCard
                                    icon={FiPhone}
                                    label="Phone Number"
                                    value={profile.phone}
                                    href={profile.phone ? `tel:${profile.phone.replace(/\s+/g, '')}` : null}
                                />
                                <DetailCard
                                    icon={FiBriefcase}
                                    label="Firm / Agency"
                                    value={profile.companyName}
                                />
                                <DetailCard
                                    icon={FiFileText}
                                    label="Tax / License ID"
                                    value={profile.licenseNumber}
                                />
                                <div className="sm:col-span-2 lg:col-span-3">
                                    <DetailCard
                                        icon={FiMapPin}
                                        label="Registered Address"
                                        value={profile.address}
                                    />
                                </div>
                            </div>

                            {/* About Me / Bio Section */}
                            <div className="mt-6 pt-6 border-t border-gray-100">
                                <div className="flex items-center gap-2 mb-3">
                                    <FiInfo size={16} className="text-[#4960B2]" />
                                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                                        About Me / Bio
                                    </h3>
                                </div>
                                <div className="bg-gray-50/70 border border-gray-100 rounded-2xl p-5 text-sm text-gray-700 leading-relaxed">
                                    {profile.about && profile.about.trim() ? (
                                        <p className="whitespace-pre-wrap">{profile.about}</p>
                                    ) : (
                                        <p className="text-gray-400 italic">
                                            No bio information provided yet. Click "Edit Profile" above to share a short summary about yourself or your property expertise.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            ) : (
                /* ===================== EDIT MODE ===================== */
                <form onSubmit={handleSaveProfile} className="bg-white rounded-2xl sm:rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-10 space-y-8">
                    {/* Photo Upload Section */}
                    <div>
                        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <FiCamera className="text-[#4960B2]" size={16} />
                            <span>Profile Picture</span>
                        </h3>

                        <div className="flex flex-col sm:flex-row items-center gap-6 p-4 sm:p-6 bg-gray-50/70 rounded-2xl border border-gray-100">
                            {/* Avatar Preview */}
                            <div className="relative group shrink-0">
                                {imagePreview ? (
                                    <img
                                        src={imagePreview}
                                        alt="Preview"
                                        className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-white shadow-md"
                                    />
                                ) : (
                                    <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#4960B2] text-white flex items-center justify-center text-3xl font-bold shadow-md">
                                        {getInitials(formData.name)}
                                    </div>
                                )}

                                {imagePreview && (
                                    <button
                                        type="button"
                                        onClick={handleRemoveImage}
                                        className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full shadow-md transition cursor-pointer"
                                        title="Remove photo"
                                    >
                                        <FiX size={14} />
                                    </button>
                                )}
                            </div>

                            {/* Upload Button & Guidelines */}
                            <div className="space-y-2 text-center sm:text-left">
                                <label className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 hover:border-[#4960B2] text-gray-700 hover:text-[#4960B2] text-xs font-bold rounded-xl transition cursor-pointer shadow-xs">
                                    <FiCamera size={15} />
                                    <span>Upload New Image</span>
                                    <input
                                        ref={inputRef}
                                        type="file"
                                        accept="image/png, image/jpeg, image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                    />
                                </label>
                                <p className="text-xs text-gray-400">
                                    Supported formats: JPG, PNG, WEBP. Maximum file size: 3MB.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Section 1: Basic Information */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider pb-2 border-b border-gray-100 flex items-center gap-2">
                            <FiUser className="text-[#4960B2]" size={16} />
                            <span>Basic Details</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField
                                label="Display Name"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                icon={FiUser}
                                placeholder="Enter your full name"
                                required={true}
                            />

                            <FormField
                                label="Email Address"
                                value={formData.email}
                                onChange={() => {}}
                                icon={FiMail}
                                disabled={true}
                                placeholder="name@example.com"
                            />
                        </div>

                        {!isSuperAdmin && (
                            <div className="space-y-1.5 sm:w-1/2">
                                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                                    Account Type
                                </label>
                                <select
                                    value={formData.userType}
                                    onChange={(e) => setFormData({ ...formData, userType: e.target.value })}
                                    className="w-full rounded-xl border border-gray-200 py-2.5 px-3.5 text-sm bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                                >
                                    <option value="buyer">Buyer</option>
                                    <option value="seller">Seller / Agent</option>
                                </select>
                            </div>
                        )}
                    </div>

                    {/* Section 2: Contact & Company Details */}
                    <div className="space-y-4">
                        <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider pb-2 border-b border-gray-100 flex items-center gap-2">
                            <FiBriefcase className="text-[#4960B2]" size={16} />
                            <span>Contact & Business Details</span>
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                            <FormField
                                label="Phone Number"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                icon={FiPhone}
                                placeholder="+91 98765 43210"
                            />

                            <FormField
                                label="Firm / Company Name"
                                value={formData.companyName}
                                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                                icon={FiBriefcase}
                                placeholder="e.g. Reliable Realty Group"
                            />

                            <FormField
                                label="Tax / License Number"
                                value={formData.licenseNumber}
                                onChange={(e) => setFormData({ ...formData, licenseNumber: e.target.value })}
                                icon={FiFileText}
                                placeholder="e.g. RERA-IND-9876"
                            />

                            <FormField
                                label="Physical Address"
                                value={formData.address}
                                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                icon={FiMapPin}
                                placeholder="e.g. Phase 7, Mohali, Punjab"
                            />
                        </div>
                    </div>

                    {/* Section 3: Bio / About Me */}
                    <div className="space-y-2">
                        <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider">
                            Bio / About Me
                        </label>
                        <textarea
                            rows={4}
                            value={formData.about}
                            onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                            placeholder="Write a brief introduction about your real estate background, specialized areas, or services offered..."
                            className="w-full rounded-xl border border-gray-200 p-3.5 text-sm bg-gray-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#4960B2] resize-none transition"
                        />
                    </div>

                    {/* Form Actions */}
                    <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 pt-4 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={handleCancel}
                            disabled={saving}
                            className="w-full sm:w-auto px-6 py-2.5 rounded-xl border border-gray-200 text-xs font-bold text-gray-600 hover:bg-gray-50 transition cursor-pointer"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={saving}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-2.5 bg-[#4960B2] hover:bg-[#3b4f98] disabled:opacity-50 text-white rounded-xl text-xs font-bold shadow-xs hover:shadow-md transition cursor-pointer"
                        >
                            {saving ? (
                                <>
                                    <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Saving Changes...</span>
                                </>
                            ) : (
                                <>
                                    <FiSave size={14} />
                                    <span>Save Profile</span>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            )}
        </div>
    );
};

export default MyProfileComp;
