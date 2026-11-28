const express = require('express');
const router = express.Router();
const {
    submitContactForm,
    getAllContacts,
    replyToContact,
    deleteContact,
} = require('../controllers/contactController');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');

// Public route: submit form
router.post('/contact', submitContactForm);
router.post('/contacts', submitContactForm);

// Superadmin & Admin routes
router.get('/contact', auth, checkRole(['superadmin', 'admin']), getAllContacts);
router.get('/contacts', auth, checkRole(['superadmin', 'admin']), getAllContacts);
router.post('/contact/:id/reply', auth, checkRole(['superadmin', 'admin']), replyToContact);
router.post('/contacts/:id/reply', auth, checkRole(['superadmin', 'admin']), replyToContact);
router.delete('/contact/:id', auth, checkRole(['superadmin']), deleteContact);
router.delete('/contacts/:id', auth, checkRole(['superadmin']), deleteContact);

module.exports = router;
