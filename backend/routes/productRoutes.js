const express = require('express');
const router = express.Router();

// @desc    Test Product Route
// @route   GET /api/products/test
router.get('/test', (req, res) => {
    res.json({ message: "Product API is working" });
});

module.exports = router;