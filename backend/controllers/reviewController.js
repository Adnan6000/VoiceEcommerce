const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Product = require('../models/Product');
const User = require('../models/User');

// @desc    Get all reviews (Testimonials)
// @route   GET /api/reviews
// @access  Public
const getReviews = asyncHandler(async (req, res) => {
    let reviews = await Review.find({})
        .populate('user', 'name')
        .populate('product', 'name');

    if (reviews.length === 0) {
        // Seed testimonials if none exist in the database
        const defaultProduct = await Product.findOne({});
        const defaultUser = await User.findOne({});

        if (defaultProduct && defaultUser) {
            await Review.create([
                {
                    user: defaultUser._id,
                    product: defaultProduct._id,
                    rating: 5,
                    comment: "Absolutely loved the rose pink sneakers, they are so comfortable! The voice assistant checkout makes shopping so fun.",
                    mediaUrl: ''
                },
                {
                    user: defaultUser._id,
                    product: defaultProduct._id,
                    rating: 5,
                    comment: "The voice assistant is so convenient, I just speak my order in Roman Urdu and it checked out automatically!",
                    mediaUrl: ''
                },
                {
                    user: defaultUser._id,
                    product: defaultProduct._id,
                    rating: 4,
                    comment: "Great quality products and very fast TCS delivery to Lahore.",
                    mediaUrl: ''
                }
            ]);
            
            // Re-fetch populated
            reviews = await Review.find({})
                .populate('user', 'name')
                .populate('product', 'name');
        }
    }

    res.json(reviews);
});

// @desc    Create a new testimonial review
// @route   POST /api/reviews
// @access  Private
const createReview = asyncHandler(async (req, res) => {
    const { productId, rating, comment, mediaUrl } = req.body;

    if (!productId || !rating || !comment) {
        res.status(400);
        throw new Error('Please fill in all required fields');
    }

    const review = await Review.create({
        user: req.user._id,
        product: productId,
        rating: Number(rating),
        comment,
        mediaUrl: mediaUrl || ''
    });

    const populated = await Review.findById(review._id)
        .populate('user', 'name')
        .populate('product', 'name');

    res.status(201).json(populated);
});

module.exports = {
    getReviews,
    createReview
};
