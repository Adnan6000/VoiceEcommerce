const express = require('express');
const router = express.Router();
const { createDeliveryRate, getDeliveryRates } = require('../controllers/deliveryController');
const { createZone, getZones, updateZone, deleteZone } = require('../controllers/deliveryZoneController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, admin, createDeliveryRate)
    .get(getDeliveryRates);

router.route('/zones')
    .post(protect, admin, createZone)
    .get(getZones);

router.route('/zones/:id')
    .put(protect, admin, updateZone)
    .delete(protect, admin, deleteZone);

module.exports = router;
