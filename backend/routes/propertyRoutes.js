const express = require('express');
const router = express.Router();
const propertyController = require('../controllers/propertyController');
const authenticate = require('../middleware/auth'); 
const checkRole = require('../middleware/checkRole');
const multer = require('multer');
const fs = require('fs');
const path = require('path');

// Ensure upload directory exists
const uploadDir = path.join(__dirname, '../uploads/properties');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Image and video upload setup
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + '-' + file.originalname.replace(/\s+/g, '-'));
    }
});

const allowedMimeTypes = [
    'image/jpeg', 'image/png', 'image/webp', 'image/jpg',
    'video/mp4', 'video/webm', 'video/quicktime', 'video/x-msvideo', 'video/avi'
];
const allowedExtensions = /\.(jpeg|jpg|png|webp|mp4|webm|mov|avi)$/i;

const fileFilter = (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const isMimeValid = allowedMimeTypes.includes(file.mimetype) || file.mimetype.startsWith('image/') || file.mimetype.startsWith('video/');
    const isExtValid = allowedExtensions.test(ext);

    if (isMimeValid || isExtValid) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid file type for "${file.originalname}". Only JPG, PNG, WEBP images and MP4, WEBM, MOV videos are allowed.`), false);
    }
};

const upload = multer({ 
    storage,
    fileFilter,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB absolute max per file
});

// Middleware wrapper to handle Multer errors and enforce image/video specific size limits gracefully
const handlePropertyMediaUpload = (req, res, next) => {
    upload.array('images', 10)(req, res, (err) => {
        if (err instanceof multer.MulterError) {
            if (err.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({ 
                    message: 'File size limit exceeded. Images must be up to 5MB and videos up to 50MB.' 
                });
            }
            if (err.code === 'LIMIT_UNEXPECTED_FILE' || err.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({ 
                    message: 'Maximum 10 files can be uploaded at a time.' 
                });
            }
            return res.status(400).json({ message: `Upload error: ${err.message}` });
        } else if (err) {
            return res.status(400).json({ message: err.message || 'File upload failed.' });
        }

        // Validate individual file sizes (5MB for images, 50MB for videos)
        if (req.files && req.files.length > 0) {
            for (const file of req.files) {
                const isImage = file.mimetype.startsWith('image/') || /\.(jpeg|jpg|png|webp)$/i.test(file.originalname);
                const isVideo = file.mimetype.startsWith('video/') || /\.(mp4|webm|mov|avi)$/i.test(file.originalname);

                if (isImage && file.size > 5 * 1024 * 1024) {
                    req.files.forEach(f => {
                        try { if (fs.existsSync(f.path)) fs.unlinkSync(f.path); } catch (e) {}
                    });
                    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
                    return res.status(400).json({ 
                        message: `Image "${file.originalname}" (${sizeMB}MB) exceeds the 5MB size limit. Please upload an image under 5MB.` 
                    });
                }

                if (isVideo && file.size > 50 * 1024 * 1024) {
                    req.files.forEach(f => {
                        try { if (fs.existsSync(f.path)) fs.unlinkSync(f.path); } catch (e) {}
                    });
                    const sizeMB = (file.size / (1024 * 1024)).toFixed(1);
                    return res.status(400).json({ 
                        message: `Video "${file.originalname}" (${sizeMB}MB) exceeds the 50MB size limit.` 
                    });
                }
            }
        }

        next();
    });
};

router.post('/upload', authenticate, handlePropertyMediaUpload, (req, res) => {
    if (!req.files || req.files.length === 0) return res.status(400).json({ message: 'No files uploaded' });
    const paths = req.files.map(file => `/uploads/properties/${file.filename}`);
    res.json({ message: 'Upload successful', images: paths });
});

router.post(
    '/',
    authenticate,
    handlePropertyMediaUpload,
    propertyController.createProperty
);

router.get('/', propertyController.getAllProperties);
router.get('/my-properties', authenticate, propertyController.getMyProperties);

// Favorite Property Endpoints
router.get('/favorites', authenticate, propertyController.getMyFavorites);
router.get('/favorite-ids', authenticate, propertyController.getMyFavoriteIds);
router.post('/:id/favorite', authenticate, propertyController.toggleFavorite);

router.put('/:id', authenticate, propertyController.updateProperty);
router.patch('/:id/status', authenticate, propertyController.updatePropertyStatus);
router.delete('/:id', authenticate, propertyController.deleteProperty);

router.get('/:id', propertyController.getPropertyById);

module.exports = router;