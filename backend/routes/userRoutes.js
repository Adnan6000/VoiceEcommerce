const express = require('express');
const router = express.Router();

// @desc    Test User Route
// @route   GET /api/users/test
router.get('/test', (req, res) => {
    res.json({ message: "User API is working" });
});

module.exports = router;