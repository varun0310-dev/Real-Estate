const Property = require('../models/Property');
const User = require('../models/User');
const Subscription = require('../models/Subscription');
const Category = require('../models/Category');
const mongoose = require('mongoose');
const {
    createNotification,
    notifyUsers,
    notifySuperadmins,
    notifyRoleUsers,
} = require('../utils/notificationService');

exports.createProperty = async (req, res) => {
    try {
        const sellerId = req.user._id;

        // Subscription guard: sellers must have an active subscription
        if (req.user.userType === 'seller') {
            const activeSub = await Subscription.findOne({
                seller: sellerId,
                status: 'active',
                expiryDate: { $gt: new Date() },
            });
            if (!activeSub) {
                return res.status(403).json({
                    message: 'Your subscription has expired. Please purchase a package to add new properties.',
                    subscriptionExpired: true,
                });
            }
        }

        const propertyData = { ...req.body };
        propertyData.seller = sellerId;
        propertyData.categoryId = req.body.category;
        propertyData.propertyStatus = 'Pending'; // Force pending status on creation

        const property = new Property(propertyData);

        if (req.files && req.files.length > 0) {
            property.images = req.files.map(file => `/uploads/properties/${file.filename}`);
        }

        await property.save();

        if (req.user.userType !== 'superadmin') {
            await notifySuperadmins({
                type: 'property_pending',
                title: 'New Property Pending Review',
                message: `${req.user.name || 'A seller'} submitted "${property.title}" for approval.`,
                link: '/dashboard/my-properties',
                metadata: { propertyId: property._id, sellerId },
            });
        }

        res.status(201).json({ message: 'Property created successfully', property });
    } catch (err) {
        console.error('Property creation error:', err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
};

exports.getAllProperties = async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 12;
        const skip = (page - 1) * limit;

        // Sorting logic
        let sortObj = { createdAt: -1 }; // Default: Newest
        if (req.query.sort) {
            switch(req.query.sort) {
                case 'price-low':
                    sortObj = { price: 1 };
                    break;
                case 'price-high':
                    sortObj = { price: -1 };
                    break;
                case 'newest':
                    sortObj = { createdAt: -1 };
                    break;
                default:
                    sortObj = { createdAt: -1 };
            }
        }

        // Default to Approved properties for public view
        let query = {};
        if (req.query.propertyStatus && req.query.propertyStatus !== 'all') {
            query.propertyStatus = { $regex: new RegExp(`^${req.query.propertyStatus}$`, 'i') };
        } else {
            // By default, always show all Approved properties
            query.propertyStatus = { $in: ['Approved', 'approved'] };
        }

        // --- REAL ESTATE FILTERING ---
        
        // 1. Listing Status (Buy/Rent)
        if (req.query.type && req.query.type !== 'all' && req.query.type !== 'All Status') {
            if (req.query.type.toLowerCase() === 'buy' || req.query.type === 'For Sale') query.propertyType = 'For Sale';
            else if (req.query.type.toLowerCase() === 'rent' || req.query.type === 'For Rent') query.propertyType = 'For Rent';
            else query.propertyType = req.query.type;
        }
        
        // 2. Categories (Multi-select support by ID or name)
        if (req.query.categoryId && req.query.categoryId !== 'all' && req.query.categoryId !== 'All Types') {
            const rawIds = req.query.categoryId.toString().split(',');
            const validIds = rawIds
                .map(id => id.trim())
                .filter(id => mongoose.Types.ObjectId.isValid(id))
                .map(id => new mongoose.Types.ObjectId(id));

            if (validIds.length > 0) {
                query.categoryId = { $in: validIds };
            }
        } else if (req.query.category && req.query.category !== 'all' && req.query.category !== 'All Types') {
            const rawNames = req.query.category.toString().split(',').map(n => n.trim()).filter(Boolean);
            if (rawNames.length > 0) {
                const nameRegexes = rawNames.map(
                    n => new RegExp(`^${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i')
                );
                const matchedCategories = await Category.find({ name: { $in: nameRegexes } }).select('_id').lean();
                query.categoryId = { $in: matchedCategories.map(c => c._id) };
            }
        }

        // 3. Location (Cascading IDs)
        if (req.query.countryId && req.query.countryId !== 'all' && mongoose.Types.ObjectId.isValid(req.query.countryId)) {
            query.countryId = new mongoose.Types.ObjectId(req.query.countryId);
        }
        if (req.query.stateId && req.query.stateId !== 'all' && mongoose.Types.ObjectId.isValid(req.query.stateId)) {
            query.stateId = new mongoose.Types.ObjectId(req.query.stateId);
        }
        if (req.query.cityId && req.query.cityId !== 'all' && mongoose.Types.ObjectId.isValid(req.query.cityId)) {
            query.cityId = new mongoose.Types.ObjectId(req.query.cityId);
        } else if (req.query.location && req.query.location !== 'all') {
             query.$or = [
                { address: { $regex: req.query.location, $options: 'i' } },
                { neighborhood: { $regex: req.query.location, $options: 'i' } }
             ];
        }

        // 4. Price Range (only filter when explicitly provided)
        const hasMin = req.query.minPrice !== undefined && req.query.minPrice !== '' && !isNaN(parseFloat(req.query.minPrice));
        const hasMax = req.query.maxPrice !== undefined && req.query.maxPrice !== '' && !isNaN(parseFloat(req.query.maxPrice));

        if (hasMin || hasMax) {
            query.price = {};
            if (hasMin) query.price.$gte = parseFloat(req.query.minPrice);
            if (hasMax) query.price.$lte = parseFloat(req.query.maxPrice);
        }

        // 5. Bedrooms & Bathrooms
        if (req.query.bedrooms && req.query.bedrooms !== 'any') {
            const val = parseInt(req.query.bedrooms);
            if (!isNaN(val)) query.bedrooms = { $gte: val };
        }
        if (req.query.bathrooms && req.query.bathrooms !== 'any') {
            const val = parseInt(req.query.bathrooms);
            if (!isNaN(val)) query.bathrooms = { $gte: val };
        }

        // 6. Square Feet
        const sMin = parseFloat(req.query.sqftMin);
        const sMax = parseFloat(req.query.sqftMax);
        if (!isNaN(sMin) || !isNaN(sMax)) {
            query.size = {};
            if (!isNaN(sMin)) query.size.$gte = sMin;
            if (!isNaN(sMax)) query.size.$lte = sMax;
        }

        // 7. Year Built
        const yMin = parseInt(req.query.yearMin);
        const yMax = parseInt(req.query.yearMax);
        if (!isNaN(yMin) || !isNaN(yMax)) {
            query.yearBuilt = {};
            if (!isNaN(yMin)) query.yearBuilt.$gte = yMin;
            if (!isNaN(yMax)) query.yearBuilt.$lte = yMax;
        }

        // 8. Keyword Search (Property Name)
        if (req.query.q) {
            query.title = { $regex: req.query.q, $options: 'i' };
        }

        // 9. Amenities (Match properties containing any or all of the selected amenity IDs)
        const rawAmenitiesParam = req.query.amenities || req.query.amenityIds;
        if (rawAmenitiesParam && rawAmenitiesParam !== 'all') {
            const rawAmenityIds = rawAmenitiesParam.toString().split(',');
            const validAmenityIds = rawAmenityIds
                .map(id => id.trim())
                .filter(id => mongoose.Types.ObjectId.isValid(id))
                .map(id => new mongoose.Types.ObjectId(id));

            if (validAmenityIds.length > 0) {
                query.amenities = { $in: validAmenityIds };
            }
        }

        const total = await Property.countDocuments(query);
        const properties = await Property.find(query)
            .populate('categoryId', 'name')
            .populate('seller', 'name profileImage')
            .populate('countryId', 'name')
            .populate('stateId', 'name')
            .populate('cityId', 'name')
            .populate('amenities', 'name')
            .sort(sortObj)
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            properties,
            total,
            page,
            pages: Math.ceil(total / limit)
        });
    } catch (err) {
        res.status(500).json({ message: 'Error fetching properties', error: err.message });
    }
};

exports.getMyProperties = async (req, res) => {
    try {
        let query = {};
        if (req.user.userType === 'superadmin') {
            // Superadmin can see everything
        } else if (req.user.userType === 'seller') {
            query.seller = req.user._id;
        } else {
            return res.status(403).json({ message: 'Access denied' });
        }

        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;

        const total = await Property.countDocuments(query);
        const properties = await Property.find(query)
            .populate('categoryId', 'name')
            .populate('seller', 'name email profileImage')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            properties,
            total,
            page,
            pages: Math.ceil(total / limit)
        });
    } catch (err) {
        res.status(500).json({ message: 'Error fetching properties', error: err.message });
    }
};

exports.updatePropertyStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!['Pending', 'Approved', 'Rejected'].includes(status)) {
            return res.status(400).json({ message: 'Invalid status' });
        }

        if (req.user.userType !== 'superadmin') {
            return res.status(403).json({ message: 'Only superadmins can update property status' });
        }

        const property = await Property.findByIdAndUpdate(id, { propertyStatus: status }, { new: true });
        if (!property) return res.status(404).json({ message: 'Property not found' });

        if (property.seller && String(property.seller) !== String(req.user._id)) {
            await createNotification({
                recipient: property.seller,
                targetRole: 'seller',
                type: 'property_status',
                title: `Property ${status}`,
                message: `Your listing "${property.title}" has been ${status.toLowerCase()}.`,
                link: '/dashboard/my-properties',
                metadata: { propertyId: property._id, status },
            });
        }

        if (status === 'Approved') {
            await notifyRoleUsers({
                targetRole: 'buyer',
                type: 'new_listing',
                title: 'New Property Listed',
                message: `"${property.title}" is now approved and available to explore.`,
                link: `/properties/${property._id}`,
                metadata: { propertyId: property._id },
            });
        } else if (status === 'Rejected') {
            const interestedBuyers = await User.find({
                favorites: property._id,
                userType: 'buyer',
                status: { $ne: false },
            })
                .select('_id')
                .lean();

            await notifyUsers({
                recipients: interestedBuyers.map((b) => b._id),
                targetRole: 'buyer',
                type: 'favorite_property_removed',
                title: 'Saved Property Unavailable',
                message: `"${property.title}" is no longer available on the marketplace.`,
                link: '/dashboard/favorites',
                metadata: { propertyId: property._id },
            });
        }

        res.status(200).json({ message: 'Property status updated successfully', property });
    } catch (err) {
        res.status(500).json({ message: 'Error updating property status', error: err.message });
    }
};

exports.updateProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await Property.findById(id);
        if (!property) return res.status(404).json({ message: 'Property not found' });

        if (req.user.userType !== 'superadmin' && property.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Subscription guard for sellers
        if (req.user.userType === 'seller') {
            const activeSub = await Subscription.findOne({
                seller: req.user._id,
                status: 'active',
                expiryDate: { $gt: new Date() },
            });
            if (!activeSub) {
                return res.status(403).json({
                    message: 'Your subscription has expired. Please purchase a package to edit properties.',
                    subscriptionExpired: true,
                });
            }
        }

        const updateData = { ...req.body };
        
        // Ensure category and location IDs are properly assigned
        if (req.body.category) updateData.categoryId = req.body.category;
        if (req.body.countryId) updateData.countryId = req.body.countryId;
        if (req.body.stateId) updateData.stateId = req.body.stateId;
        if (req.body.cityId) updateData.cityId = req.body.cityId;

        const updatedProperty = await Property.findByIdAndUpdate(id, updateData, { new: true });

        const priceChanged = req.body.price !== undefined && Number(req.body.price) !== Number(property.price);
        const titleChanged = req.body.title && req.body.title !== property.title;
        if (updatedProperty && updatedProperty.propertyStatus === 'Approved' && (priceChanged || titleChanged)) {
            const interestedBuyers = await User.find({
                favorites: property._id,
                userType: 'buyer',
                status: { $ne: false },
            })
                .select('_id')
                .lean();

            await notifyUsers({
                recipients: interestedBuyers.map((b) => b._id),
                targetRole: 'buyer',
                type: 'favorite_property_updated',
                title: 'Saved Property Updated',
                message: priceChanged
                    ? `Price updated for "${updatedProperty.title}" to ₹${Number(updatedProperty.price || 0).toLocaleString('en-IN')}.`
                    : `"${updatedProperty.title}" has updated listing details.`,
                link: `/properties/${updatedProperty._id}`,
                metadata: { propertyId: updatedProperty._id },
            });
        }

        res.status(200).json({ message: 'Property updated successfully', property: updatedProperty });
    } catch (err) {
        res.status(500).json({ message: 'Error updating property', error: err.message });
    }
};

exports.deleteProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const property = await Property.findById(id);
        if (!property) return res.status(404).json({ message: 'Property not found' });

        if (req.user.userType !== 'superadmin' && property.seller.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Subscription guard for sellers
        if (req.user.userType === 'seller') {
            const activeSub = await Subscription.findOne({
                seller: req.user._id,
                status: 'active',
                expiryDate: { $gt: new Date() },
            });
            if (!activeSub) {
                return res.status(403).json({
                    message: 'Your subscription has expired. Please purchase a package to delete properties.',
                    subscriptionExpired: true,
                });
            }
        }

        const interestedBuyers = await User.find({
            favorites: property._id,
            userType: 'buyer',
            status: { $ne: false },
        })
            .select('_id')
            .lean();

        await Property.findByIdAndDelete(id);

        if (interestedBuyers.length > 0) {
            await notifyUsers({
                recipients: interestedBuyers.map((b) => b._id),
                targetRole: 'buyer',
                type: 'favorite_property_removed',
                title: 'Saved Property Removed',
                message: `"${property.title}" has been removed by the owner.`,
                link: '/dashboard/favorites',
                metadata: { propertyId: property._id },
            });
        }

        if (req.user.userType === 'superadmin' && property.seller && String(property.seller) !== String(req.user._id)) {
            await createNotification({
                recipient: property.seller,
                targetRole: 'seller',
                type: 'property_deleted',
                title: 'Property Listing Removed',
                message: `Your property "${property.title}" was removed by an administrator.`,
                link: '/dashboard/my-properties',
                metadata: { propertyId: property._id },
            });
        }

        res.status(200).json({ message: 'Property deleted successfully' });
    } catch (err) {
        res.status(500).json({ message: 'Error deleting property', error: err.message });
    }
};

exports.getPropertyById = async (req, res) => {
    try {
        const property = await Property.findById(req.params.id)
            .populate('categoryId')
            .populate('amenities')
            .populate('seller', 'name lastname email phone companyName profileImage about licenseNumber')
            .populate('countryId')
            .populate('stateId')
            .populate('cityId');

        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        res.json({ property });
    } catch (err) {
        console.error('Error fetching property by ID:', err);
        res.status(500).json({ message: 'Server Error', error: err.message });
    }
};

// Toggle favorite property for authenticated user (buyer)
exports.toggleFavorite = async (req, res) => {
    try {
        const userId = req.user._id;
        const { id: propertyId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(propertyId)) {
            return res.status(400).json({ message: 'Invalid property ID' });
        }

        const property = await Property.findById(propertyId);
        if (!property) {
            return res.status(404).json({ message: 'Property not found' });
        }

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const favorites = user.favorites || [];
        const isFav = favorites.some(favId => favId.toString() === propertyId.toString());

        if (isFav) {
            await User.findByIdAndUpdate(userId, { $pull: { favorites: propertyId } });
            return res.status(200).json({
                message: 'Removed from favorites',
                isFavorite: false,
                propertyId
            });
        } else {
            await User.findByIdAndUpdate(userId, { $addToSet: { favorites: propertyId } });

            if (property.seller && String(property.seller) !== String(userId)) {
                await createNotification({
                    recipient: property.seller,
                    targetRole: 'seller',
                    type: 'property_favorited',
                    title: 'Property Saved by a Buyer',
                    message: `${user.name || 'A buyer'} added "${property.title}" to their favorites.`,
                    link: '/dashboard/my-properties',
                    metadata: { propertyId: property._id, buyerId: userId },
                });
            }

            return res.status(200).json({
                message: 'Added to favorites',
                isFavorite: true,
                propertyId
            });
        }
    } catch (err) {
        console.error('toggleFavorite error:', err);
        res.status(500).json({ message: 'Server error updating favorites', error: err.message });
    }
};

// Get all favorited properties populated for the logged in user
exports.getMyFavorites = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId)
            .populate({
                path: 'favorites',
                populate: [
                    { path: 'categoryId', select: 'name' },
                    { path: 'cityId', select: 'name' },
                    { path: 'stateId', select: 'name' },
                    { path: 'countryId', select: 'name' },
                    { path: 'amenities', select: 'name' },
                    { path: 'seller', select: 'name email companyName profileImage' }
                ]
            })
            .lean();

        // Filter out any properties that might have been hard-deleted
        const favorites = (user?.favorites || []).filter(p => p && p._id);

        res.status(200).json({
            favorites,
            count: favorites.length
        });
    } catch (err) {
        console.error('getMyFavorites error:', err);
        res.status(500).json({ message: 'Server error retrieving favorites', error: err.message });
    }
};

// Get only array of favorite property IDs for lightweight status check
exports.getMyFavoriteIds = async (req, res) => {
    try {
        const userId = req.user._id;
        const user = await User.findById(userId).select('favorites').lean();
        const ids = (user?.favorites || []).map(id => id.toString());
        res.status(200).json({
            favoriteIds: ids
        });
    } catch (err) {
        console.error('getMyFavoriteIds error:', err);
        res.status(500).json({ message: 'Server error retrieving favorite IDs', error: err.message });
    }
};