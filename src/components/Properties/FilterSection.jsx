import React, { useState, useEffect } from 'react';
import { FiSearch, FiRefreshCw } from 'react-icons/fi';
import axios from 'axios';
import { API_URL } from '../../config';
import { saveRecentSearch } from '../../hooks/useRecentActivity';

const PRICE_STEPS = [
    { value: '25000', label: '₹25K' },
    { value: '50000', label: '₹50K' },
    { value: '100000', label: '₹1 L' },
    { value: '250000', label: '₹2.5 L' },
    { value: '500000', label: '₹5 L' },
    { value: '1000000', label: '₹10 L' },
    { value: '2500000', label: '₹25 L' },
    { value: '5000000', label: '₹50 L' },
    { value: '10000000', label: '₹1 Cr' },
    { value: '25000000', label: '₹2.5 Cr' },
    { value: '50000000', label: '₹5 Cr' },
    { value: '100000000', label: '₹10 Cr' },
    { value: '250000000', label: '₹25 Cr' },
    { value: '500000000', label: '₹50 Cr' },
    { value: '', label: 'No Limit' }
];

const PRICE_PRESETS = [
    { label: 'All (No Limit)', min: '', max: '' },
    { label: '< ₹50 L', min: '', max: '5000000' },
    { label: '₹50 L – ₹1 Cr', min: '5000000', max: '10000000' },
    { label: '₹1 Cr – ₹5 Cr', min: '10000000', max: '50000000' },
    { label: '₹5 Cr+', min: '50000000', max: '' },
];

const formatPriceBadge = (amount) => {
    if (!amount && amount !== 0) return '';
    const num = Number(amount);
    if (isNaN(num)) return '';
    if (num >= 10000000) {
        const cr = num / 10000000;
        return `₹${cr % 1 === 0 ? cr : cr.toFixed(2)} Cr`;
    }
    if (num >= 100000) {
        const l = num / 100000;
        return `₹${l % 1 === 0 ? l : l.toFixed(1)} Lakh`;
    }
    if (num >= 1000) {
        return `₹${(num / 1000).toFixed(0)}k`;
    }
    return `₹${num.toLocaleString('en-IN')}`;
};

const getPriceRangeLabel = (min, max) => {
    if (!min && !max) return 'All Budgets (No Limit)';
    if (min && !max) return `${formatPriceBadge(min)} & above (No Limit)`;
    if (!min && max) return `Up to ${formatPriceBadge(max)}`;
    return `${formatPriceBadge(min)} – ${formatPriceBadge(max)}`;
};

const getSliderIndex = (maxPrice) => {
    if (!maxPrice && maxPrice !== 0) return PRICE_STEPS.length - 1;
    const num = Number(maxPrice);
    if (isNaN(num)) return PRICE_STEPS.length - 1;
    let closestIdx = PRICE_STEPS.length - 1;
    let minDiff = Infinity;
    PRICE_STEPS.forEach((step, idx) => {
        if (step.value === '') return;
        const diff = Math.abs(Number(step.value) - num);
        if (diff < minDiff) {
            minDiff = diff;
            closestIdx = idx;
        }
    });
    const maxStepVal = Number(PRICE_STEPS[PRICE_STEPS.length - 2].value);
    if (num > maxStepVal) return PRICE_STEPS.length - 1;
    return closestIdx;
};

const FilterSection = ({ filters, setFilters, onSearch, onReset, categories: propCategories }) => {
    const [localQuery, setLocalQuery] = useState(filters.query);
    const [categories, setCategories] = useState(Array.isArray(propCategories) ? propCategories : []);
    const [amenitiesList, setAmenitiesList] = useState([]);
    const [countries, setCountries] = useState([]);
    const [states, setStates] = useState([]);
    const [cities, setCities] = useState([]);

    useEffect(() => {
        if (Array.isArray(propCategories)) {
            setCategories(propCategories);
        }
    }, [propCategories]);

    // Initial data fetch
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                if (Array.isArray(propCategories)) {
                    const [countRes, amenRes] = await Promise.all([
                        axios.get(`${API_URL}/api/locations/countries`),
                        axios.get(`${API_URL}/api/amenities`)
                    ]);
                    setCountries(countRes.data);
                    setAmenitiesList(Array.isArray(amenRes.data) ? amenRes.data : (amenRes.data?.amenities || []));
                } else {
                    const [catRes, countRes, amenRes] = await Promise.all([
                        axios.get(`${API_URL}/api/categories/all`),
                        axios.get(`${API_URL}/api/locations/countries`),
                        axios.get(`${API_URL}/api/amenities`)
                    ]);
                    setCategories(catRes.data);
                    setCountries(countRes.data);
                    setAmenitiesList(Array.isArray(amenRes.data) ? amenRes.data : (amenRes.data?.amenities || []));
                }
            } catch (err) {
                console.error('Error fetching initial data:', err);
            }
        };
        fetchInitialData();
    }, []);

    // Cascading selection for states when country changes
    useEffect(() => {
        const fetchStates = async () => {
            if (!filters.countryId || filters.countryId === 'all') {
                setStates([]);
                setCities([]);
                return;
            }
            try {
                const res = await axios.get(`${API_URL}/api/locations/states/${filters.countryId}`);
                setStates(res.data);
            } catch (err) {
                console.error('Error fetching states:', err);
            }
        };
        fetchStates();
    }, [filters.countryId]);

    // Cascading selection for cities when state changes
    useEffect(() => {
        const fetchCities = async () => {
            if (!filters.stateId || filters.stateId === 'all') {
                setCities([]);
                return;
            }
            try {
                const res = await axios.get(`${API_URL}/api/locations/cities/${filters.stateId}`);
                setCities(res.data);
            } catch (err) {
                console.error('Error fetching cities:', err);
            }
        };
        fetchCities();
    }, [filters.stateId]);

    // Update local keyword state if filters are reset from parent
    useEffect(() => {
        setLocalQuery(filters.query);
    }, [filters.query]);

    const handleSearchProperties = () => {
        const updatedFilters = { ...filters, query: localQuery };
        setFilters(updatedFilters);
        onSearch(updatedFilters);

        // Track this search in recent activity
        // Build a location label from selected city/state/country names
        const locationLabel = getLocationLabel();
        saveRecentSearch({ ...updatedFilters, locationLabel });
    };

    // Helper to get human-readable location from current filter selections
    const getLocationLabel = () => {
        const selectedCity = cities.find(c => c._id === filters.cityId);
        if (selectedCity) return selectedCity.name;

        const selectedState = states.find(s => s._id === filters.stateId);
        if (selectedState) return selectedState.name;

        const selectedCountry = countries.find(c => c._id === filters.countryId);
        if (selectedCountry) return selectedCountry.name;

        return '';
    };

    const handleResetAll = () => {
        setLocalQuery('');
        onReset();
    };

    const handleTypeChange = (id) => {
        setFilters((prev) => {
            let updated;
            if (id === 'all') {
                updated = ['all'];
            } else {
                updated = prev.propertyTypes.includes(id)
                    ? prev.propertyTypes.filter(t => t !== id && t !== 'all')
                    : [...prev.propertyTypes.filter(t => t !== 'all'), id];
            }
            if (updated.length === 0) updated = ['all'];
            return { ...prev, propertyTypes: updated, categoryName: '' };
        });
    };

    const handleAmenityChange = (id) => {
        setFilters((prev) => {
            const current = prev.amenities || [];
            const updated = current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id];
            return { ...prev, amenities: updated };
        });
    };

    return (
        <div className="w-full max-w-[400px] bg-white lg:rounded-2xl p-6 shadow-lg text-sm font-medium h-full overflow-y-auto custom-scrollbar">
            <h2 className="text-xl font-bold mb-6">Listing Filter</h2>

            <div className="mb-6">
                <label className="block mb-2 font-semibold">Find your home</label>
                <div className="relative">
                    <FiSearch className="absolute left-3 top-3 text-gray-400" />
                    <input
                        type="text"
                        value={localQuery}
                        onChange={(e) => setLocalQuery(e.target.value)}
                        placeholder="What are you looking for?"
                        className="w-full pl-10 pr-4 py-2 border rounded-lg focus:outline-none focus:ring-1 focus:ring-[#4960B2] cursor-pointer"
                    />
                </div>
            </div>

            <div className="mb-6">
                <label className="block mb-2 font-semibold">Listing Status</label>
                <div className="flex flex-col space-y-2">
                    {[
                        { id: 'all', label: 'All' },
                        { id: 'For Sale', label: 'Buy' },
                        { id: 'For Rent', label: 'Rent' }
                    ].map((item) => (
                        <label key={item.id} className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="radio"
                                name="status"
                                value={item.id}
                                checked={filters.status === item.id}
                                onChange={() => setFilters({ ...filters, status: item.id })}
                                className="accent-[#4960B2] cursor-pointer"
                            />
                            {item.label}
                        </label>
                    ))}
                </div>
            </div>

            <div className="mb-6">
                <label className="block mb-2 font-semibold">Property Type</label>
                <div className="flex flex-col space-y-2 max-h-[135px] overflow-y-auto p-2.5 border border-gray-100 rounded-lg bg-gray-50/40 custom-scrollbar">
                    <label className="flex items-center gap-2 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={filters.propertyTypes.includes('all')}
                            onChange={() => handleTypeChange('all')}
                            className="accent-[#4960B2] cursor-pointer"
                        />
                        All Types
                    </label>
                    {categories.map((cat) => (
                        <label key={cat._id} className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={filters.propertyTypes.includes(cat._id)}
                                onChange={() => handleTypeChange(cat._id)}
                                className="accent-[#4960B2] cursor-pointer"
                            />
                            {cat.name}
                        </label>
                    ))}
                </div>
            </div>

            {amenitiesList.length > 0 && (
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-2">
                        <label className="font-semibold">
                            Amenities
                            {(filters.amenities?.length || 0) > 0 && (
                                <span className="ml-1.5 text-xs font-bold text-[#4960B2]">
                                    ({filters.amenities.length})
                                </span>
                            )}
                        </label>
                        {(filters.amenities?.length || 0) > 0 && (
                            <button
                                type="button"
                                onClick={() => setFilters((prev) => ({ ...prev, amenities: [] }))}
                                className="text-xs text-[#4960B2] hover:underline font-semibold cursor-pointer"
                            >
                                Clear
                            </button>
                        )}
                    </div>
                    <div className="flex flex-col space-y-2 max-h-[135px] overflow-y-auto p-2.5 border border-gray-100 rounded-lg bg-gray-50/40 custom-scrollbar">
                        {amenitiesList.map((amenity) => (
                            <label key={amenity._id} className="flex items-center gap-2 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={(filters.amenities || []).includes(amenity._id)}
                                    onChange={() => handleAmenityChange(amenity._id)}
                                    className="accent-[#4960B2] cursor-pointer"
                                />
                                {amenity.name}
                            </label>
                        ))}
                    </div>
                </div>
            )}

            <div className="mb-6">
                <div className="flex items-center justify-between mb-1.5">
                    <label className="font-semibold text-gray-800">Price Range</label>
                    {(filters.minPrice || filters.maxPrice) && (
                        <button
                            type="button"
                            onClick={() => setFilters(prev => ({ ...prev, minPrice: '', maxPrice: '' }))}
                            className="text-xs text-[#4960B2] hover:underline font-semibold cursor-pointer"
                        >
                            Reset
                        </button>
                    )}
                </div>
                <div className="mb-3">
                    <span className="inline-flex items-center text-xs font-semibold px-2.5 py-1 rounded-md bg-[#4960B2]/10 text-[#4960B2]">
                        {getPriceRangeLabel(filters.minPrice, filters.maxPrice)}
                    </span>
                </div>

                <div className="space-y-1 mb-3">
                    <div className="flex justify-between text-[11px] text-gray-400 font-medium">
                        <span>₹0</span>
                        <span>Max: {filters.maxPrice ? formatPriceBadge(filters.maxPrice) : 'No Limit'}</span>
                    </div>
                    <input
                        type="range"
                        className="w-full accent-[#4960B2] cursor-pointer"
                        min="0"
                        max={PRICE_STEPS.length - 1}
                        step="1"
                        value={getSliderIndex(filters.maxPrice)}
                        onChange={(e) => {
                            const idx = parseInt(e.target.value);
                            setFilters(prev => ({ ...prev, maxPrice: PRICE_STEPS[idx].value }));
                        }}
                    />
                </div>

                <div className="flex items-center justify-between gap-2 mb-3">
                    <div className="relative w-1/2">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                        <input
                            type="number"
                            placeholder="Min Price"
                            value={filters.minPrice || ''}
                            onChange={(e) => setFilters(prev => ({ ...prev, minPrice: e.target.value }))}
                            className="w-full pl-6 pr-2 py-1.5 border rounded-lg text-xs outline-none focus:border-[#4960B2] focus:ring-1 focus:ring-[#4960B2]"
                        />
                    </div>
                    <span className="text-gray-400 text-xs font-semibold">–</span>
                    <div className="relative w-1/2">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 text-xs">₹</span>
                        <input
                            type="number"
                            placeholder="Max (No Limit)"
                            value={filters.maxPrice || ''}
                            onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: e.target.value }))}
                            className="w-full pl-6 pr-2 py-1.5 border rounded-lg text-xs outline-none focus:border-[#4960B2] focus:ring-1 focus:ring-[#4960B2]"
                        />
                    </div>
                </div>

                {/* Quick Budget Chips */}
                <div className="flex gap-1.5 flex-wrap">
                    {PRICE_PRESETS.map((preset) => {
                        const isActive = (filters.minPrice || '') === preset.min && (filters.maxPrice || '') === preset.max;
                        return (
                            <button
                                key={preset.label}
                                type="button"
                                onClick={() => setFilters(prev => ({ ...prev, minPrice: preset.min, maxPrice: preset.max }))}
                                className={`text-[11px] px-2.5 py-1 rounded-full border transition-all cursor-pointer font-medium ${
                                    isActive
                                        ? 'bg-[#4960B2] text-white border-[#4960B2]'
                                        : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-[#4960B2] hover:text-[#4960B2]'
                                }`}
                            >
                                {preset.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="mb-6">
                <label className="block mb-2 font-semibold">Bedrooms</label>
                <div className="flex gap-2 flex-wrap">
                    {['any', '1', '2', '3', '4', '5'].map((num) => (
                        <button
                            key={num}
                            className={`px-3 py-1.5 border rounded-full font-semibold transition-all cursor-pointer ${filters.bedrooms === num ? 'bg-[#4960B2] text-white border-[#4960B2]' : 'bg-white text-gray-500 hover:border-[#4960B2]'}`}
                            onClick={() => setFilters({ ...filters, bedrooms: num })}
                        >
                            {num === 'any' ? 'Any' : num + '+'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-6">
                <label className="block mb-2 font-semibold">Bathrooms</label>
                <div className="flex gap-2 flex-wrap">
                    {['any', '1', '2', '3', '4', '5'].map((num) => (
                        <button
                            key={num}
                            className={`px-3 py-1.5 border rounded-full font-semibold transition-all cursor-pointer ${filters.bathrooms === num ? 'bg-[#4960B2] text-white border-[#4960B2]' : 'bg-white text-gray-500 hover:border-[#4960B2]'}`}
                            onClick={() => setFilters({ ...filters, bathrooms: num })}
                        >
                            {num === 'any' ? 'Any' : num + '+'}
                        </button>
                    ))}
                </div>
            </div>

            <div className="mb-6 flex flex-col gap-3">
                <label className="block font-semibold">Location</label>
                <select
                    className="w-full px-4 py-2.5 border rounded-lg cursor-pointer outline-none focus:ring-1 focus:ring-[#4960B2]"
                    value={filters.countryId}
                    onChange={(e) => setFilters({ ...filters, countryId: e.target.value, stateId: 'all', cityId: 'all' })}
                >
                    <option value="all">Global (Any Country)</option>
                    {countries.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>

                <select
                    className="w-full px-4 py-2.5 border rounded-lg cursor-pointer disabled:opacity-50 outline-none"
                    value={filters.stateId}
                    disabled={!states.length}
                    onChange={(e) => setFilters({ ...filters, stateId: e.target.value, cityId: 'all' })}
                >
                    <option value="all">Any State</option>
                    {states.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                </select>

                <select
                    className="w-full px-4 py-2.5 border rounded-lg cursor-pointer disabled:opacity-50 outline-none"
                    value={filters.cityId}
                    disabled={!cities.length}
                    onChange={(e) => setFilters({ ...filters, cityId: e.target.value })}
                >
                    <option value="all">Any City</option>
                    {cities.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                </select>
            </div>

            <div className="mb-6 grid grid-cols-2 gap-4">
                <div>
                    <label className="block mb-2 font-semibold">Square Feet</label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            placeholder="Min."
                            value={filters.sqftMin}
                            onChange={(e) => setFilters({ ...filters, sqftMin: e.target.value })}
                            className="w-full px-2 py-1.5 border rounded-md font-semibold outline-none"
                        />
                        <input
                            type="number"
                            placeholder="Max."
                            value={filters.sqftMax}
                            onChange={(e) => setFilters({ ...filters, sqftMax: e.target.value })}
                            className="w-full px-2 py-1.5 border rounded-md font-semibold outline-none"
                        />
                    </div>
                </div>
                <div>
                    <label className="block mb-2 font-semibold">Year Built</label>
                    <div className="flex gap-2">
                        <input
                            type="number"
                            placeholder="Min"
                            value={filters.yearMin}
                            onChange={(e) => setFilters({ ...filters, yearMin: e.target.value })}
                            className="w-full px-2 py-1.5 border rounded-md font-semibold outline-none"
                        />
                        <input
                            type="number"
                            placeholder="Max"
                            value={filters.yearMax}
                            onChange={(e) => setFilters({ ...filters, yearMax: e.target.value })}
                            className="w-full px-2 py-1.5 border rounded-md font-semibold outline-none"
                        />
                    </div>
                </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 border-t pt-6">
                <button
                    className="w-full bg-[#4960B2] text-white py-3 rounded-xl flex items-center justify-center gap-2 font-bold shadow-md hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer"
                    onClick={handleSearchProperties}
                >
                    <FiSearch className="text-lg" /> Search Properties
                </button>
                <div className="flex justify-start items-center text-sm">
                    <button onClick={handleResetAll} className="flex items-center gap-2 text-gray-400 hover:text-[#4960B2] font-semibold transition-colors cursor-pointer capitalize">
                        <FiRefreshCw /> Reset Filters
                    </button>
                </div>
            </div>
        </div>
    );
};

export default FilterSection;
