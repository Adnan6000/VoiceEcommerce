const express = require('express');
const router = express.Router();
const { createDeliveryRate, getDeliveryRates } = require('../controllers/deliveryController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, admin, createDeliveryRate)
    .get(getDeliveryRates);

module.exports = router;
