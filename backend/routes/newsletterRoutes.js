const express = require('express');
const router = express.Router();
const {
    subscribe,
    unsubscribe,
    verifyUnsubscribeToken,
    getAllSubscribers,
    sendBroadcast,
    toggleSubscriberStatus,
    deleteSubscriber,
} = require('../controllers/newsletterController');
const auth = require('../middleware/auth');
const checkRole = require('../middleware/checkRole');

// Public endpoints
router.post('/subscribe', subscribe);
router.post('/unsubscribe', unsubscribe);
router.get('/unsubscribe', unsubscribe);
router.get('/verify', verifyUnsubscribeToken);

// Superadmin endpoints
router.get('/subscribers', auth, checkRole(['superadmin', 'admin']), getAllSubscribers);
router.post('/broadcast', auth, checkRole(['superadmin', 'admin']), sendBroadcast);
router.put('/subscribers/:id/toggle', auth, checkRole(['superadmin', 'admin']), toggleSubscriberStatus);
router.delete('/subscribers/:id', auth, checkRole(['superadmin']), deleteSubscriber);

module.exports = router;
