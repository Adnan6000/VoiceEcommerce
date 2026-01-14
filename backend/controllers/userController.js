const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');

// @desc Forgot Password (Send Email)
// @route POST /api/users/fogotpassword
// @access Public
const forgotPassword = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) { 
        res.status(404);
        throw new Error('User not found');
    }

    // Get Reset Token
    const resetToken = user.getResetPasswordToken();
    await user.save({ validateBeforeSave: false });

    // Create Reset URL
    // NOTE: This URL points to your Frontend (React) page
    const resetUrl = `http://localhost:3000/passwordreset/${resetToken}`;

    const message = ` You requested a password reset. Please click this link: \n\n ${resetUrl}`;

    try {
        await sendEmail({
            email: user.email,
            subject: 'Password Reset Token',
            message
        });

        res.status(200).json({ success: true, data: 'Email sent' });
    } catch (err) {
        // If email fails, reset the token fields
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(500);
        throw new Error('Email could not be sent');
    }
});

// @desc  Reset Password (Set New Password)
// @route PUT /api/users/resetpassword/:resettoken
// @access Public
const resetPassword = asyncHandler(async (req, res) => {
    // 1. Get token from URL and Hash it (to match DB)
    const resetPasswordToken = crypto
        .createHash('sha256')
        .update(req.params.resettoken)
        .digest('hex');
    // 2. Find user with that token and ensure it hasn't expired
    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() } // $gt mean "Greater Than"
    });

    if (!user) {
        res.status(400);
        throw new Error('Invalid Token');
    }

    // 3. Set new Password
    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(201).json({ success: true, message: 'Password Updated Success'});
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    // 1. GET INPUT (Removed Gender)
    const { name, email, password } = req.body;

    // 2. VALIDATION
    if (!name || !email || !password) {
        res.status(400);
        throw new Error('Please include Name, Email, and Password');
    }

    // 3. CHECK EXISTS
    const userExists = await User.findOne({ email });
    if (userExists) {
        res.status(400);
        throw new Error('User already exists');
    }

    // 4. CREATE USER (No Gender field needed)
    const user = await User.create({
        name,
        email,
        password
    });

    // 5. SEND RESPONSE (With Neutral Message)
    if (user) {
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            token: generateToken(user._id),
            // UPDATED SMS: No Sir/Ma'am, just Name
            message: `Registration successful. Welcome to Voice Shop, ${user.name}.`
        });
    } else {
        res.status(400);
        throw new Error('Invalid user data');
    }
});

// @desc    Auth user & get token
// @route   POST /api/users/login
// @access  Public
const authUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            token: generateToken(user._id),
            // UPDATED SMS: Neutral Greeting
            message: `Login successful. Welcome back, ${user.name}.`
        });
    } else {
        res.status(401);
        throw new Error('Invalid email or password');
    }
});

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            message: `Profile retrieved for ${user.name}.`
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

module.exports = {
    registerUser,
    authUser,
    getUserProfile,
    forgotPassword,
    resetPassword
};