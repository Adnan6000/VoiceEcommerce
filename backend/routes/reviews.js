// File: backend/routes/reviews.js
const express = require('express');
const router = express.Router();
const Review = require('../models/Review');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const { protect: isAuth, admin: isAdmin } = require('../middleware/authMiddleware');
const asyncHandler = require('express-async-handler');

// POST /api/reviews (auth required)
router.post('/', isAuth, asyncHandler(async (req, res) => {
  const { product, rating, title, body } = req.body;
  if (!product || !rating) {
    res.status(400);
    throw new Error('Product and rating are required');
  }

  // Check if this user bought this product
  const userOrders = await Order.find({ user: req.user._id });
  const orderIds = userOrders.map(o => o._id);
  const orderedItem = await OrderItem.findOne({ order: { $in: orderIds }, product });

  const review = await Review.create({
    product,
    user: req.user._id,
    rating,
    title,
    body,
    isVerifiedPurchase: !!orderedItem,
    isApproved: false
  });

  res.status(201).json(review);
}));

// GET /api/reviews (admin: all; public: approved for a product)
router.get('/', asyncHandler(async (req, res) => {
  const { product, approved } = req.query;
  let filter = {};
  if (product) filter.product = product;
  if (approved !== undefined) {
    filter.isApproved = approved === 'true';
  }

  const reviews = await Review.find(filter)
    .populate('user', 'name')
    .populate('product', 'name')
    .sort({ createdAt: -1 });

  res.json(reviews);
}));

// PUT /api/reviews/:id/approve (admin)
router.put('/:id/approve', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const review = await Review.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  // Recalculate product avgRating & reviewCount
  const approvedReviews = await Review.find({ product: review.product, isApproved: true });
  const count = approvedReviews.length;
  const avg = count ? (approvedReviews.reduce((sum, r) => sum + r.rating, 0) / count) : 0;

  await Product.findByIdAndUpdate(review.product, {
    avgRating: Number(avg.toFixed(1)),
    reviewCount: count
  });

  res.json(review);
}));

// DELETE /api/reviews/:id (admin)
router.delete('/:id', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);
  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  const productId = review.product;
  await review.deleteOne();

  // Recalculate product avgRating & reviewCount
  const approvedReviews = await Review.find({ product: productId, isApproved: true });
  const count = approvedReviews.length;
  const avg = count ? (approvedReviews.reduce((sum, r) => sum + r.rating, 0) / count) : 0;

  await Product.findByIdAndUpdate(productId, {
    avgRating: Number(avg.toFixed(1)),
    reviewCount: count
  });

  res.json({ message: 'Deleted' });
}));

module.exports = router;
