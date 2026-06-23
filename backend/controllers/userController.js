const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const jwt = require('jsonwebtoken');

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
    const resetUrl = `http://localhost:5173/passwordreset/${resetToken}`;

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
        password,
        isVerified: false
    });

    // 5. SEND RESPONSE (With Neutral Message)
    if (user) {
        const verificationToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
        const verifyUrl = `http://localhost:5173/verify-email/${verificationToken}`;
        const message = `Welcome to VocoMart! Please verify your email by clicking the link below:\n\n${verifyUrl}`;

        try {
            await sendEmail({
                email: user.email,
                subject: 'Email Verification',
                message
            });
        } catch (emailError) {
            console.error("Verification email sending failed:", emailError);
        }

        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            isVerified: user.isVerified,
            token: generateToken(user._id),
            message: `Registration successful. Welcome to VocoMart, ${user.name}. A verification email has been sent.`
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
            isVerified: user.isVerified,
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
            isVerified: user.isVerified,
            message: `Profile retrieved for ${user.name}.`
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});
// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if (user) {
        user.name = req.body.name || user.name;
        user.email = req.body.email || user.email;
        user.phone = req.body.phone !== undefined ? req.body.phone : user.phone;
        user.shippingAddress = req.body.shippingAddress !== undefined ? req.body.shippingAddress : user.shippingAddress;
        
        if (req.body.password) {
            user.password = req.body.password;
        }

        const updatedUser = await user.save();

        res.json({
            _id: updatedUser._id,
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            shippingAddress: updatedUser.shippingAddress,
            isAdmin: updatedUser.isAdmin,
            isVerified: updatedUser.isVerified,
            token: generateToken(updatedUser._id),
            message: `Profile updated successfully.`
        });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Get all users
// @route   GET /api/users
// @access  Private/Admin
const getUsers = asyncHandler(async (req, res) => {
    const users = await User.find({});
    res.json(users);
});

// @desc    Delete user
// @route   DELETE /api/users/:id
// @access  Private/Admin
const deleteUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.params.id);

    if (user) {
        if (user.isAdmin) {
            res.status(400);
            throw new Error('Cannot delete an admin user');
        }
        await user.deleteOne();
        res.json({ message: 'User removed successfully' });
    } else {
        res.status(404);
        throw new Error('User not found');
    }
});

// @desc    Verify email address using token
// @route   GET /api/users/verify/:token
// @access  Public
const verifyEmail = asyncHandler(async (req, res) => {
    try {
        const decoded = jwt.verify(req.params.token, process.env.JWT_SECRET);
        const user = await User.findById(decoded.id);

        if (!user) {
            res.status(404);
            throw new Error('User not found');
        }

        if (user.isVerified) {
            return res.status(200).json({ success: true, message: 'Email is already verified' });
        }

        user.isVerified = true;
        await user.save();

        res.status(200).json({ success: true, message: 'Email verified successfully!' });
    } catch (error) {
        console.error("Verification error:", error);
        res.status(400);
        throw new Error('Invalid or expired verification token');
    }
});

// @desc    Resend email verification link
// @route   POST /api/users/resend-verification
// @access  Public
const resendVerificationEmail = asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    if (user.isVerified) {
        res.status(400);
        throw new Error('Email is already verified');
    }

    const verificationToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    const verifyUrl = `http://localhost:5173/verify-email/${verificationToken}`;
    const message = `Please verify your email by clicking the link below:\n\n${verifyUrl}`;

    await sendEmail({
        email: user.email,
        subject: 'Email Verification',
        message
    });

    res.json({ success: true, message: 'Verification email sent!' });
});

module.exports = {
    registerUser,
    authUser,
    getUserProfile,
    updateUserProfile,
    forgotPassword,
    resetPassword,
    getUsers,
    deleteUser,
    verifyEmail,
    resendVerificationEmail
};