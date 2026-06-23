const express = require('express');
const router = express.Router();
const { createCoupon, getCoupons, validateCoupon } = require('../controllers/couponController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, admin, createCoupon)
    .get(protect, admin, getCoupons);

router.post('/validate', protect, validateCoupon);

module.exports = router;
