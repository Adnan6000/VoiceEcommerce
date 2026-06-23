const express = require('express');
const router = express.Router();
const {
    getProducts,
    getProductById,
    createProduct,
    deleteProduct,
    updateProduct,
    createProductReview
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

// Public can view, Admin can create
router.route('/')
    .get(getProducts)
    .post(protect, admin, createProduct);

router.route('/:id')
    .get(getProductById)
    .delete(protect, admin, deleteProduct) // New
    .put(protect, admin, updateProduct);

router.route('/:id/reviews')
    .post(protect, createProductReview);

module.exports = router;