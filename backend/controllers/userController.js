const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const generateToken = require('../utils/generateToken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const jwt = require('jsonwebtoken');

// @desc    Forgot Password (Send Email)
// @route   POST /api/users/fogotpassword
// @access  Public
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

    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/passwordreset/${resetToken}`;
    const message = `You requested a password reset. Please click the link below to reset your password:\n\n${resetUrl}\n\nThis link will expire in 10 minutes.\n\nIf you didn't request this, please ignore this email.`;

    try {
        // We DO await this one, because if it fails, we must rollback the reset token for security
        await sendEmail({
            email: user.email,
            subject: 'Password Reset Request',
            message
        });
        
        console.log(`✅ Password reset email sent to ${user.email.split('@')[0]}@***`);
        res.status(200).json({ success: true, data: 'Password reset email has been sent to your email address' });
    } catch (err) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;
        await user.save({ validateBeforeSave: false });

        res.status(500);
        throw new Error('Email could not be sent. Please try again later.');
    }
});

// @desc    Reset Password (Set New Password)
// @route   PUT /api/users/resetpassword/:resettoken
// @access  Public
const resetPassword = asyncHandler(async (req, res) => {
    const resetPasswordToken = crypto
        .createHash('sha256')
        .update(req.params.resettoken)
        .digest('hex');
        
    const user = await User.findOne({
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() }
    });

    if (!user) {
        res.status(400);
        throw new Error('Invalid Token');
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;
    await user.save();

    res.status(201).json({ success: true, message: 'Password Updated Successfully'});
});

// @desc    Register a new user
// @route   POST /api/users
// @access  Public
const registerUser = asyncHandler(async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        res.status(400);
        throw new Error('Please include Name, Email, and Password');
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        res.status(400);
        throw new Error('Please provide a valid email address');
    }

    if (password.length < 6) {
        res.status(400);
        throw new Error('Password must be at least 6 characters long');
    }

    const userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
        res.status(400);
        throw new Error('Email is already registered. Please login or use a different email.');
    }

    const user = await User.create({
        name: name.trim(),
        email: email.toLowerCase(),
        password,
        isVerified: false
    });

    if (user) {
        const verificationToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
        const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email/${verificationToken}`;
        const message = `Welcome to VocoMart, ${user.name}!\n\nPlease verify your email address by clicking the link below:\n\n${verifyUrl}\n\nThis link will expire in 24 hours.\n\nIf you didn't create this account, please ignore this email.`;

        // OPTIMIZATION: Removed 'await'. Node handles this in the background.
        sendEmail({
            email: user.email,
            subject: 'Welcome to VocoMart - Verify Your Email',
            message
        }).then(() => {
            console.log(`✅ Registration email sent to ${user.email.split('@')[0]}@***`);
        }).catch((emailError) => {
            console.error("Verification email sending failed:", emailError.message);
        });

        // Response is sent INSTANTLY
        res.status(201).json({
            _id: user._id,
            name: user.name,
            email: user.email,
            isAdmin: user.isAdmin,
            isVerified: user.isVerified,
            token: generateToken(user._id),
            message: `Registration successful! Welcome to VocoMart, ${user.name}. Please check your email to verify your account.`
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
    // OPTIMIZATION: .select('-password') ensures we don't load heavy password hashes into RAM
    const users = await User.find({}).select('-password');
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
            return res.status(200).json({ success: true, message: 'Your email is already verified. You can login now.' });
        }

        user.isVerified = true;
        await user.save();

        console.log(`✅ Email verified for ${user.email.split('@')[0]}@***`);
        res.status(200).json({ success: true, message: 'Email verified successfully! You can now login to your account.' });
    } catch (error) {
        console.error("Verification error:", error.message);
        res.status(400);
        throw new Error('Invalid or expired verification token. Please request a new one.');
    }
});

// @desc    Resend email verification link
// @route   POST /api/users/resend-verification
// @access  Public
const resendVerificationEmail = asyncHandler(async (req, res) => {
    const { email } = req.body;
    
    if (!email) {
        res.status(400);
        throw new Error('Please provide an email address');
    }

    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
        res.status(404);
        throw new Error('User not found');
    }

    if (user.isVerified) {
        res.status(400);
        throw new Error('Your email is already verified.');
    }

    const verificationToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    const verifyUrl = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/verify-email/${verificationToken}`;
    const message = `Please verify your email address by clicking the link below:\n\n${verifyUrl}\n\nThis link will expire in 24 hours.`;

    try {
        // OPTIMIZATION: Removed 'await'. Fast response for the user.
        sendEmail({
            email: user.email,
            subject: 'VocoMart - Email Verification',
            message
        }).then(() => {
            console.log(`✅ Verification email resent to ${user.email.split('@')[0]}@***`);
        }).catch(() => {});
        
        res.json({ success: true, message: 'Verification email has been resent. Please check your email.' });
    } catch (error) {
        res.status(500);
        throw new Error('Failed to send verification email. Please try again later.');
    }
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