const express = require('express');
const router = express.Router();
const {
    createCategory,
    getCategories,
    deleteCategory,
    updateCategory
} = require('../controllers/categoryController');

// Import Middleware
const { protect, admin } = require('../middleware/authMiddleware');

// Route for "/"
// GET: Public (Anyone can see categories)
// POST: Admin Only (Only can create)
router.route('/')
    .get(getCategories)
    .post(protect, admin, createCategory);

// Route for "/:id" (Deleting specific category)
router.route('/:id')
    .delete(protect, admin, deleteCategory)
    .put(protect, admin, updateCategory);

// // @desc    Test Category Route
// // @route   GET /api/categories/test
// router.get('/test', (req, res) => {
//     res.json({ message: "Category API is working" });
// });

module.exports = router;