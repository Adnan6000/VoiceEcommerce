// File: backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { registerUser, authUser, getUserProfile, forgotPassword, resetPassword } = require('../controllers/userController');

//Importing the Guard
const { protect } = require('../middleware/authMiddleware');

// The Route
router.post('/', registerUser);
router.post('/login', authUser);
router.post('/forgotpassword', forgotPassword);

router.put('/resetpassword/:resettoken', resetPassword);

// --- PROTECTED ROUTE ---
router.get('/profile', protect, getUserProfile);

module.exports = router;