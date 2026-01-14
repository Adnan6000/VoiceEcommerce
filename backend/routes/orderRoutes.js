const express = require('express');
const router = express.Router();
const {
    addOrderItems,
    getOrderById,
    updateOrderToShipped,
    getMyOrders,
    getOrders
} = require('../controllers/orderController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/')
    .post(protect, addOrderItems) //Create Order (Customer)
    .get(protect, admin, getOrders); // Admin sees all

router.route('/myorders')
    .get(protect, getMyOrders); // User sees theirs

router.route('/:id')
    .get(protect, getOrderById); // View Order (Customer/Admin)

router.route('/:id/ship')
    .put(protect, admin, updateOrderToShipped); // Ship Order (Admin Only)

module.exports = router;