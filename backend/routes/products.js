// File: backend/routes/products.js
const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const { protect: isAuth, admin: isAdmin } = require('../middleware/authMiddleware');
const {
    getProductById,
    createProduct,
    deleteProduct,
    updateProduct,
    getProductReviewEligibility,
    exportProducts,
    importProducts,
    updateProductStatus
} = require('../controllers/productController');
const multer = require('multer');
const upload = multer({ storage: multer.memoryStorage() });

// CSV Import / Export
router.get('/export', isAuth, isAdmin, exportProducts);
router.post('/import', isAuth, isAdmin, upload.single('file'), importProducts);

// GET /api/products - public route with filters & pagination
router.get('/', async (req, res) => {
  try {
    const { category, tag, search, sort, page = 1, limit = 12 } = req.query;
    let filter = { isActive: true }; // always for public
    if (category) filter.category = category;
    if (tag) filter.tags = tag;
    if (search) {
      const words = search.split(/\s+/).filter(w => w.length > 0);
      if (words.length > 0) {
        filter.$and = words.map(word => ({
          $or: [
            { name: { $regex: word, $options: 'i' } },
            { brand: { $regex: word, $options: 'i' } }
          ]
        }));
      }
    }
    const sortMap = {
      price_asc: { price: 1 },
      price_desc: { price: -1 },
      rating: { avgRating: -1 },
      newest: { createdAt: -1 }
    };
    const products = await Product.find(filter)
      .sort(sortMap[sort] || { createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit))
      .populate('category', 'name slug');
    const total = await Product.countDocuments(filter);
    res.json({ products, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// Admin GET /api/products/admin/all
router.get('/admin/all', isAuth, isAdmin, async (req, res) => {
  try {
    const { search, page = 1, limit = 20 } = req.query;
    let filter = {};
    if (search) filter.name = { $regex: search, $options: 'i' };
    const products = await Product.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit).limit(Number(limit))
      .populate('category', 'name');
    const total = await Product.countDocuments(filter);
    res.json({ products, total });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/products/bulk (admin only)
router.put('/bulk', isAuth, isAdmin, async (req, res) => {
  try {
    const { ids, update } = req.body;
    await Product.updateMany({ _id: { $in: ids } }, update);
    res.json({ message: 'Bulk update successful' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET product detail (Public)
router.get('/:id', getProductById);

// Create, Update, Delete (Admin)
router.post('/', isAuth, isAdmin, createProduct);
router.put('/:id', isAuth, isAdmin, updateProduct);
router.delete('/:id', isAuth, isAdmin, deleteProduct);
router.patch('/:id/status', isAuth, isAdmin, updateProductStatus);

// Eligibility check
router.get('/:id/review-eligibility', isAuth, getProductReviewEligibility);

module.exports = router;
