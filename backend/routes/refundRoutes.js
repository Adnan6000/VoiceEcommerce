const express = require('express');
const router = express.Router();
const {
    getRefundPolicy,
    updateRefundPolicy,
    createRefundRequest,
    getRefundRequests,
    updateRefundRequest
} = require('../controllers/refundController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/policy')
    .get(getRefundPolicy)
    .put(protect, admin, updateRefundPolicy);

router.route('/request')
    .post(protect, createRefundRequest);

router.route('/requests')
    .get(protect, admin, getRefundRequests);

router.route('/requests/:id')
    .patch(protect, admin, updateRefundRequest);

module.exports = router;
