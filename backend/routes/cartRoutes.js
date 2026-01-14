// File: backend/routes/cartRoutes.js
const express = require('express');
const router = express.Router();
const { addToCart, getCart } = require('../controllers/cartController');
const { protect } = require('../middleware/authMiddleware');

// All Cart routes must be Protected (Logged in)
router.route('/')
    .post(protect, addToCart)
    .get(protect, getCart);

module.exports = router;