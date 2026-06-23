// File: backend/middleware/authMiddleware.js
const jwt = require('jsonwebtoken');
const asyncHandler = require('express-async-handler');
const User = require('../models/User');

// --- Guard 1 : Protect (Checks if User is Logged In) ---
const protect = asyncHandler(async (req, res, next) => {
    let token;

    //Check if the "Authorization" header exists and starts with "Bearer"
    if (
        req.headers.authorization && 
        req.headers.authorization.startsWith('Bearer')
    ) {
        try {
            // Get token from header (removes the word "Bearer ")
            token = req.headers.authorization.split(' ')[1];

            // Decode the wristband to get the User ID
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Find the user in DB and attach to the request (exclude password)
            req.user = await User.findById(decoded.id).select('-password');

            next(); // Move to the next stop
        } catch (error) {
            console.error(error);
            res.status(401);
            throw new Error('Not authorized, token failed');
        }
    }
    
    if (!token) {
        // No token provided
        res.status(401);
        throw new Error('Not authorized, no token');
    }
});

// --- Guard 2 : Admin (Checks if User is an Admin) ---
const admin = (req, res, next) => {
    if (req.user && req.user.isAdmin) {
        next(); // Allowed!
    } else {
        res.status(401);
        throw new Error('Not authorized as an admin');
    }
};

module.exports = { protect, admin };