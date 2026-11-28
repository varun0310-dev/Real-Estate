import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import { FiHeart, FiMapPin, FiMaximize, FiArrowRight, FiSearch, FiTrash2, FiExternalLink } from 'react-icons/fi';
import { FaHeart, FaBuilding } from 'react-icons/fa';
import { LuBed, LuBath } from 'react-icons/lu';
import { API_URL } from '../../config';

const MyFav = () => {
    const navigate = useNavigate();
    const [favorites, setFavorites] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [removingId, setRemovingId] = useState(null);

    const fetchFavorites = async () => {
        const token = localStorage.getItem('token');
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            const res = await axios.get(`${API_URL}/api/properties/favorites`, {
                headers: { Authorization: `Bearer ${token}` }
            });
            setFavorites(res.data?.favorites || []);
        } catch (err) {
            console.error('Error fetching favorites:', err);
            toast.error(err.response?.data?.message || 'Failed to load favorite properties');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFavorites();

        const handleFavoritesSync = () => {
            fetchFavorites();
        };

        window.addEventListener('favoritesUpdated', handleFavoritesSync);
        return () => window.removeEventListener('favoritesUpdated', handleFavoritesSync);
    }, []);

    const handleRemoveFavorite = async (propertyId, propertyTitle) => {
        const token = localStorage.getItem('token');
        if (!token) return;

        setRemovingId(propertyId);
        // Optimistic UI update
        const previousFavorites = [...favorites];
        setFavorites(prev => prev.filter(p => p._id !== propertyId));

        try {
            await axios.post(`${API_URL}/api/properties/${propertyId}/favorite`, {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            toast.success(`"${propertyTitle || 'Property'}" removed from favorites`);
            window.dispatchEvent(new CustomEvent('favoritesUpdated'));
        } catch (err) {
            console.error('Error removing favorite:', err);
            setFavorites(previousFavorites);
            toast.error(err.response?.data?.message || 'Failed to remove from favorites');
        } finally {
            setRemovingId(null);
        }
    };

    // Filter favorites by title or address search query
    const filteredFavorites = favorites.filter((item) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const titleMatch = item.title?.toLowerCase().includes(q);
        const cityMatch = item.cityId?.name?.toLowerCase().includes(q);
        const addressMatch = item.address?.toLowerCase().includes(q);
        return titleMatch || cityMatch || addressMatch;
    });

    return (
        <div className="space-y-6 max-w-7xl mx-auto pb-12">
            {/* Page Header */}
            <div className="bg-white rounded-2xl p-6 shadow-xs border border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-red-50 text-red-500 flex items-center justify-center">
                            <FaHeart size={18} />
                        </div>
                        <div>
                            <div className="flex items-center gap-2">
                                <h1 className="text-xl md:text-2xl font-bold text-gray-900">
                                    My Favorite Properties
                                </h1>
                                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#4960B2]/10 text-[#4960B2]">
                                    {favorites.length} Saved
                                </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Properties you have bookmarked for quick reference, comparison, and updates.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Search bar & Browse button */}
                <div className="flex items-center gap-3">
                    {favorites.length > 0 && (
                        <div className="relative w-full sm:w-64">
                            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                            <input
                                type="text"
                                placeholder="Filter saved listings..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4960B2]"
                            />
                        </div>
                    )}
                    <Link
                        to="/properties"
                        className="px-4 py-2 bg-[#4960B2] text-white text-xs font-bold rounded-xl hover:bg-[#3b4f98] transition flex items-center gap-1.5 shrink-0 shadow-xs"
                    >
                        <span>Browse Listings</span>
                        <FiArrowRight size={13} />
                    </Link>
                </div>
            </div>

            {/* Content Body */}
            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm p-4 space-y-4">
                            <div className="w-full aspect-video bg-gray-200 rounded-2xl" />
                            <div className="h-5 bg-gray-200 rounded-md w-3/4" />
                            <div className="h-4 bg-gray-100 rounded-md w-1/2" />
                            <div className="h-8 bg-gray-100 rounded-xl w-full" />
                        </div>
                    ))}
                </div>
            ) : favorites.length === 0 ? (
                /* Empty state when no favorites have been saved */
                <div className="bg-white rounded-3xl p-12 text-center border border-gray-100 shadow-xs max-w-xl mx-auto my-8">
                    <div className="w-16 h-16 rounded-3xl bg-red-50 text-red-400 flex items-center justify-center mx-auto mb-4">
                        <FiHeart size={32} />
                    </div>
                    <h3 className="text-lg font-bold text-gray-900 mb-1">
                        No Favorite Properties Yet
                    </h3>
                    <p className="text-xs text-gray-500 max-w-sm mx-auto mb-6 leading-relaxed">
                        You haven't bookmarked any listings yet. Explore our verified properties and tap the heart icon on any listing to save it here for easy access.
                    </p>
                    <Link
                        to="/properties"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-[#4960B2] text-white text-xs font-bold rounded-xl hover:bg-[#3b4f98] transition shadow-md hover:shadow-lg"
                    >
                        <FaBuilding size={14} />
                        <span>Explore All Properties</span>
                    </Link>
                </div>
            ) : filteredFavorites.length === 0 ? (
                /* Empty state when search query matches nothing */
                <div className="bg-white rounded-2xl p-8 text-center border border-gray-100 text-gray-400 text-xs">
                    No saved properties match "{searchQuery}".
                </div>
            ) : (
                /* Grid of favorited properties */
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredFavorites.map((item) => (
                        <div
                            key={item._id}
                            className="bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 flex flex-col group"
                        >
                            {/* Image Header with Price & Remove Button */}
                            <div className="relative overflow-hidden aspect-video bg-gray-100">
                                <img
                                    src={item.images && item.images[0] ? `${API_URL}${item.images[0]}` : 'https://via.placeholder.com/600x400?text=No+Image'}
                                    alt={item.title}
                                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                                />

                                {/* Property Type Badge */}
                                <div className="absolute top-4 left-4 flex gap-1.5">
                                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-white/95 text-gray-800 shadow-xs backdrop-blur-xs">
                                        {item.propertyType || 'For Sale'}
                                    </span>
                                    {item.categoryId?.name && (
                                        <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-[#4960B2]/90 text-white shadow-xs backdrop-blur-xs">
                                            {item.categoryId.name}
                                        </span>
                                    )}
                                </div>

                                {/* Remove from Favorites Button */}
                                <button
                                    type="button"
                                    onClick={() => handleRemoveFavorite(item._id, item.title)}
                                    disabled={removingId === item._id}
                                    title="Remove from favorites"
                                    className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/95 hover:bg-white text-red-500 shadow-md flex items-center justify-center transition-transform hover:scale-110 active:scale-95 cursor-pointer z-10"
                                >
                                    <FaHeart size={16} className="text-red-500 fill-red-500" />
                                </button>

                                {/* Price Banner */}
                                <div className="absolute bottom-3 left-3 text-white text-base font-black px-3 py-1.5 rounded-xl bg-[#1e2d5c]/85 backdrop-blur-xs border border-white/15">
                                    ₹{Number(item.price || 0).toLocaleString('en-IN')}
                                </div>
                            </div>

                            {/* Card Content */}
                            <div className="p-5 flex-1 flex flex-col justify-between">
                                <div>
                                    <h3 className="text-base font-bold text-gray-900 mb-1.5 truncate group-hover:text-[#4960B2] transition">
                                        {item.title}
                                    </h3>

                                    <p className="text-xs text-gray-500 flex items-center mb-4 truncate font-medium">
                                        <FiMapPin className="mr-1.5 text-[#4960B2] shrink-0" size={14} />
                                        <span className="truncate">
                                            {item.address || item.cityId?.name || item.neighborhood || 'Location upon request'}
                                        </span>
                                    </p>

                                    {/* Specs strip */}
                                    <div className="flex items-center justify-between py-3 border-y border-gray-100 text-xs text-gray-600 mb-4 font-medium">
                                        <span className="flex items-center gap-1">
                                            <LuBed size={16} className="text-[#4960B2]" />
                                            <span>{item.bedrooms || 0} Bed</span>
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <LuBath size={15} className="text-[#4960B2]" />
                                            <span>{item.bathrooms || 0} Bath</span>
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <FiMaximize size={14} className="text-[#4960B2]" />
                                            <span>{item.size || 0} Sqft</span>
                                        </span>
                                    </div>
                                </div>

                                {/* Footer actions */}
                                <div className="flex items-center justify-between pt-2">
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveFavorite(item._id, item.title)}
                                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-gray-400 hover:text-red-500 transition cursor-pointer"
                                    >
                                        <FiTrash2 size={13} />
                                        <span>Remove</span>
                                    </button>

                                    <Link
                                        to={`/properties/${item._id}`}
                                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-[#4960B2] text-white text-xs font-bold hover:bg-[#3b4f98] transition shadow-xs"
                                    >
                                        <span>View Details</span>
                                        <FiExternalLink size={12} />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MyFav;
