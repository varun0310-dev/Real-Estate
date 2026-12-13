import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import FilterSection from './FilterSection';
import PropertiesSection from './PropertiesSection';
import { useSearchParams } from 'react-router-dom';
import { API_URL } from '../../config';

const parseCategoryIdsFromUrl = (catIdParam) => {
    if (!catIdParam || catIdParam === 'all' || catIdParam === 'All Types') return ['all'];
    const ids = catIdParam.split(',').map((id) => id.trim()).filter(Boolean);
    return ids.length > 0 ? ids : ['all'];
};

const parseIdListFromUrl = (param) => {
    if (!param || param === 'all') return [];
    return param.split(',').map((id) => id.trim()).filter(Boolean);
};

const resolveCategoryFilterFromUrl = (catNameParam, catIdParam, categories) => {
    if (catIdParam && catIdParam !== 'all' && catIdParam !== 'All Types') {
        return {
            propertyTypes: parseCategoryIdsFromUrl(catIdParam),
            categoryName: ''
        };
    }

    if (catNameParam && catNameParam !== 'all' && catNameParam !== 'All Types') {
        const names = catNameParam.split(',').map((n) => n.trim().toLowerCase()).filter(Boolean);
        const matchedIds = categories
            .filter((cat) => names.includes(cat.name?.trim().toLowerCase()))
            .map((cat) => cat._id);

        if (matchedIds.length > 0) {
            return { propertyTypes: matchedIds, categoryName: '' };
        }
        return { propertyTypes: ['all'], categoryName: catNameParam };
    }

    return { propertyTypes: ['all'], categoryName: '' };
};

const PropertiesMainComp = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    const urlLocation = searchParams.get('location') || '';
    const urlCityId = searchParams.get('cityId') || 'all';
    const urlCategory = searchParams.get('category') || '';
    const urlCategoryId = searchParams.get('categoryId') || '';
    const urlAmenities = searchParams.get('amenities') || '';

    const needsInitialCategoryLookup = Boolean(
        urlCategory && !urlCategoryId && urlCategory !== 'all' && urlCategory !== 'All Types'
    );

    const [categories, setCategories] = useState([]);
    const [categoriesLoaded, setCategoriesLoaded] = useState(false);
    const [isFilterReady, setIsFilterReady] = useState(!needsInitialCategoryLookup);

    // Pending filters being edited in the sidebar
    const [filters, setFilters] = useState({
        query: '',
        status: 'all',
        propertyTypes: urlCategoryId ? parseCategoryIdsFromUrl(urlCategoryId) : ['all'],
        categoryName: '',
        amenities: parseIdListFromUrl(urlAmenities),
        minPrice: '',
        maxPrice: '',
        bedrooms: 'any',
        bathrooms: 'any',
        location: urlLocation,
        countryId: 'all',
        stateId: 'all',
        cityId: urlCityId,
        sqftMin: '',
        sqftMax: '',
        yearMin: '',
        yearMax: ''
    });

    // Active filters used for API fetching
    const [activeFilters, setActiveFilters] = useState(filters);
    const filtersRef = useRef(filters);
    filtersRef.current = filters;

    const lastSyncedUrlRef = useRef({
        location: urlLocation,
        cityId: urlCityId,
        category: needsInitialCategoryLookup ? null : urlCategory,
        categoryId: urlCategoryId,
        amenities: urlAmenities
    });

    // Fetch categories once so URL ?category=<name> can map directly to sidebar checkboxes & categoryId
    useEffect(() => {
        let isMounted = true;
        const fetchCategories = async () => {
            try {
                const res = await axios.get(`${API_URL}/api/categories/all`);
                if (isMounted) {
                    setCategories(Array.isArray(res.data) ? res.data : []);
                }
            } catch (err) {
                console.error('Error fetching categories:', err);
            } finally {
                if (isMounted) {
                    setCategoriesLoaded(true);
                }
            }
        };
        fetchCategories();
        return () => {
            isMounted = false;
        };
    }, []);

    // Sync filters when URL query params change or once categories finish loading for ?category=...
    useEffect(() => {
        const loc = searchParams.get('location') || '';
        const cid = searchParams.get('cityId') || 'all';
        const cat = searchParams.get('category') || '';
        const catId = searchParams.get('categoryId') || '';
        const amenitiesParam = searchParams.get('amenities') || '';

        const needsCategoryLookup = Boolean(cat && !catId && cat !== 'all' && cat !== 'All Types');
        if (needsCategoryLookup && !categoriesLoaded) {
            setIsFilterReady(false);
            return;
        }

        const prev = lastSyncedUrlRef.current;
        const urlChanged =
            loc !== prev.location ||
            cid !== prev.cityId ||
            cat !== prev.category ||
            catId !== prev.categoryId ||
            amenitiesParam !== prev.amenities;

        if (urlChanged || !isFilterReady) {
            const resolvedCategory = resolveCategoryFilterFromUrl(cat, catId, categories);
            const updated = {
                ...filtersRef.current,
                location: loc,
                cityId: cid,
                propertyTypes: resolvedCategory.propertyTypes,
                categoryName: resolvedCategory.categoryName,
                amenities: amenitiesParam !== prev.amenities
                    ? parseIdListFromUrl(amenitiesParam)
                    : filtersRef.current.amenities
            };
            setFilters(updated);
            setActiveFilters(updated);

            lastSyncedUrlRef.current = {
                location: loc,
                cityId: cid,
                category: cat,
                categoryId: catId,
                amenities: amenitiesParam
            };
            setIsFilterReady(true);
        }
    }, [searchParams, categories, categoriesLoaded, isFilterReady]);

    const handleSearch = (currentFilters = filters) => {
        setActiveFilters({ ...currentFilters });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleReset = () => {
        const resetData = {
            query: '',
            status: 'all',
            propertyTypes: ['all'],
            categoryName: '',
            amenities: [],
            minPrice: '',
            maxPrice: '',
            bedrooms: 'any',
            bathrooms: 'any',
            location: '',
            countryId: 'all',
            stateId: 'all',
            cityId: 'all',
            sqftMin: '',
            sqftMax: '',
            yearMin: '',
            yearMax: ''
        };
        lastSyncedUrlRef.current = {
            location: '',
            cityId: 'all',
            category: '',
            categoryId: '',
            amenities: ''
        };
        if (searchParams.toString()) {
            setSearchParams({}, { replace: true });
        }
        setFilters(resetData);
        setActiveFilters({ ...resetData });
    };

    return (
        <div className="flex max-w-[1320px] mx-auto overflow-visible relative">
            <FilterSection
                filters={filters}
                setFilters={setFilters}
                onSearch={handleSearch}
                onReset={handleReset}
                categories={categories}
            />
            <PropertiesSection filters={activeFilters} isFilterReady={isFilterReady} />
        </div>
    );
};

export default PropertiesMainComp;
