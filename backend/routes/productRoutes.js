const express = require('express');
const router = express.Router();
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

const {
    getProducts,
    getProductById,
    createProduct,
    deleteProduct,
    updateProduct,
    createProductReview,
    getProductReviewEligibility,
    exportProducts,
    importProducts,
    updateProductStatus
} = require('../controllers/productController');
const { protect, admin } = require('../middleware/authMiddleware');

// CSV Import / Export
router.get('/export', protect, admin, exportProducts);
router.post('/import', protect, admin, upload.single('file'), importProducts);

// Public can view, Admin can create
router.route('/')
    .get(getProducts)
    .post(protect, admin, createProduct);

router.route('/:id')
    .get(getProductById)
    .delete(protect, admin, deleteProduct) // New
    .put(protect, admin, updateProduct);

router.patch('/:id/status', protect, admin, updateProductStatus);

router.get('/:id/review-eligibility', protect, getProductReviewEligibility);

router.route('/:id/reviews')
    .post(protect, createProductReview);

module.exports = router;