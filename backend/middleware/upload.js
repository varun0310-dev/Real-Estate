// middleware/upload.js

const multer = require('multer');
const path = require('path');
const fs = require('fs');

const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage config
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        const ext = path.extname(file.originalname);
        const filename = `${Date.now()}-${file.fieldname}${ext}`;
        cb(null, filename);
    }
});

// File filter to allow images (jpg, png, webp, svg)
const fileFilter = (req, file, cb) => {
    const allowedTypes = /\.(jpeg|jpg|png|webp|svg)$/i;
    const ext = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mime = /image\/(jpeg|jpg|png|webp|svg\+xml)/i.test(file.mimetype);

    if (ext || mime) {
        cb(null, true);
    } else {
        cb(new Error(`Invalid file type for "${file.originalname}". Only JPG, PNG, WEBP, and SVG image files are allowed.`), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

module.exports = upload;