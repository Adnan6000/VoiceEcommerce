// File: backend/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const { registerUser, authUser, getUserProfile, updateUserProfile, forgotPassword, resetPassword, getUsers, deleteUser, verifyEmail, resendVerificationEmail } = require('../controllers/userController');

//Importing the Guard
const { protect, admin } = require('../middleware/authMiddleware');

// The Route
router.route('/').post(registerUser).get(protect, admin, getUsers);
router.post('/login', authUser);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resettoken', resetPassword);
router.get('/verify/:token', verifyEmail);
router.post('/resend-verification', resendVerificationEmail);

// --- PROTECTED ROUTE ---
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);

// --- ADMIN ROUTE ---
router.route('/:id').delete(protect, admin, deleteUser);

module.exports = router;