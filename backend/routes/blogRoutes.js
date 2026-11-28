const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');
const upload = require('../middleware/upload');

// Public routes
router.get('/', blogController.getAllBlogs);
router.get('/:id', blogController.getBlogById);

// Superadmin only routes
router.post(
    '/',
    auth,
    checkRole(['superadmin']),
    upload.single('image'),
    blogController.createBlog
);

router.put(
    '/:id',
    auth,
    checkRole(['superadmin']),
    upload.single('image'),
    blogController.updateBlog
);

router.delete(
    '/:id',
    auth,
    checkRole(['superadmin']),
    blogController.deleteBlog
);

module.exports = router;
