
const User = require('../models/User');
const { assignBasicPlan } = require('./subscriptionController');
const { notifySuperadmins } = require('../utils/notificationService');

exports.updateProfile = async (req, res) => {
    try {
        const userId = req.user?._id;

        if (!userId) {
            return res.status(401).json({ message: 'User not authenticated' });
        }

        const {
            name,
            lastname,
            about,
            phone,
            address,
            city,
            state,
            zipCode,
            userType,
            companyName,
            licenseNumber,
            agencyName,
            yearsOfExperience,
            specialization,
            location
        } = req.body;

        const isSuperAdmin = req.user?.userType === 'superadmin' || req.user?.role === 'superadmin';

        // Security enforcement: Non-superadmins cannot elevate userType or role to superadmin
        if (!isSuperAdmin) {
            if (userType === 'superadmin' || req.body.role === 'superadmin') {
                return res.status(403).json({
                    message: 'Forbidden: Cannot change userType or role to superadmin'
                });
            }
        }

        const updateData = {
            name,
            lastname,
            about,
            phone,
            address,
            city,
            state,
            zipCode,
            companyName,
            licenseNumber,
            agencyName,
            yearsOfExperience,
            specialization
        };

        // Handle userType validation and assignment
        if (userType !== undefined) {
            if (isSuperAdmin) {
                // If the user is already a superadmin, retain their superadmin status
                updateData.userType = 'superadmin';
            } else {
                // Allow only 'buyer' or 'seller' from a user profile update request
                if (!['buyer', 'seller'].includes(userType)) {
                    return res.status(400).json({
                        message: 'Invalid userType: only buyer or seller is allowed'
                    });
                }
                updateData.userType = userType;
            }
        }

        if (location && typeof location === 'string') {
            try {
                const parsedLocation = JSON.parse(location);
                if (parsedLocation?.type === 'Point' && Array.isArray(parsedLocation.coordinates)) {
                    updateData.location = parsedLocation;
                }
            } catch (err) {
                console.warn('Invalid location format:', err.message);
            }
        }

        if (req.file) {
            updateData.profileImage = `/uploads/${req.file.filename}`;
        }

        console.log('Updating user with ID:', userId);
        console.log('Update payload:', updateData);

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            {
                new: true,
                runValidators: true
            }
        ).select('-password -otp -otpExpiresAt -refreshToken -resetPasswordToken -resetPasswordExpiresAt');

        if (!updatedUser) {
            return res.status(404).json({ message: 'User not found' });
        }

        // Auto-assign Basic plan if user just became a seller
        if (updateData.userType === 'seller' && req.user?.userType !== 'seller') {
            await assignBasicPlan(updatedUser._id);
        }

        if (updateData.userType && updateData.userType !== req.user?.userType) {
            await notifySuperadmins({
                type: 'role_switched',
                title: 'User Role Switched',
                message: `${updatedUser.name} switched account type to ${updateData.userType}.`,
                link: '/dashboard/manage-users',
                metadata: { userId: updatedUser._id, userType: updateData.userType },
            });
        }

        const safeUser = updatedUser.toObject ? updatedUser.toObject() : { ...updatedUser };
        delete safeUser.password;
        delete safeUser.otp;
        delete safeUser.otpExpiresAt;
        delete safeUser.refreshToken;
        delete safeUser.resetPasswordToken;
        delete safeUser.resetPasswordExpiresAt;

        res.status(200).json({ message: 'Profile updated', user: safeUser });
    } catch (err) {
        console.error('Profile update error:', err.message);
        res.status(400).json({ message: 'Bad Request', error: err.message });
    }
};

exports.getMyProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select(
            '-password -otp -otpExpiresAt -refreshToken -resetPasswordToken -resetPasswordExpiresAt'
        );
        if (!user) return res.status(404).json({ message: 'User not found' });

        const safeUser = user.toObject ? user.toObject() : { ...user };
        delete safeUser.password;
        delete safeUser.otp;
        delete safeUser.otpExpiresAt;
        delete safeUser.refreshToken;
        delete safeUser.resetPasswordToken;
        delete safeUser.resetPasswordExpiresAt;

        res.status(200).json({ user: safeUser });
    } catch (err) {
        res.status(500).json({ message: 'Server error' });
    }
};
