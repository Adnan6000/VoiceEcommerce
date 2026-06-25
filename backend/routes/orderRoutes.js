const express = require('express');
const router = express.Router();
const {
    addOrderItems,
    getOrderById,
    updateOrderToShipped,
    updateOrderToDelivered,
    updateOrderStatus,
    getMyOrders,
    getOrders,
    getOrderTrackingById,
    getProfitLossStats,
    getFinancialReport
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, addOrderItems) //Create Order (Customer)
    .get(protect, admin, getOrders); // Admin sees all

router.route('/myorders')
    .get(protect, getMyOrders); // User sees theirs

router.route('/profit-loss')
    .get(protect, admin, getProfitLossStats);

router.route('/financial-report')
    .get(protect, admin, getFinancialReport);

router.route('/:id')
    .get(protect, getOrderById) // View Order (Customer/Admin)
    .put(protect, admin, updateOrderStatus); // Update Status (Admin)

router.route('/:id/track')
    .get(getOrderTrackingById); // Public Order Tracking (no auth required)

router.route('/:id/ship')
    .put(protect, admin, updateOrderToShipped); // Ship Order (Admin Only)

router.route('/:id/deliver')
    .put(protect, admin, updateOrderToDelivered); // Mark as Delivered (Admin Only)

module.exports = router;