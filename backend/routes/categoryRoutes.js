const express = require('express');
const router = express.Router();

// @desc    Test Category Route
// @route   GET /api/categories/test
router.get('/test', (req, res) => {
    res.json({ message: "Category API is working" });
});

module.exports = router;