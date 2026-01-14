const express = require('express');
const router = express.Router();
const { 
    addVariant, 
    getProductVariants 
} = require('../controllers/variantController');
const { protect, admin } = require('../middleware/authMiddleware');

// Route to Add Variant (Admin only)
router.route('/')
    .post(protect, admin, addVariant);

// Route to Get Variants (Public)
router.route('/:productId')
    .get(getProductVariants);

// --- CRITICAL: This line must be here ---
module.exports = router;