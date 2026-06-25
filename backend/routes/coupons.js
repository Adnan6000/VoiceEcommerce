// File: backend/routes/coupons.js
const express = require('express');
const router = express.Router();
const Coupon = require('../models/Coupon');
const { protect: isAuth, admin: isAdmin } = require('../middleware/authMiddleware');
const asyncHandler = require('express-async-handler');

// POST /api/coupons/validate (auth)
router.post('/validate', isAuth, asyncHandler(async (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) {
    res.status(400);
    throw new Error('Coupon code is required');
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
  if (!coupon) {
    return res.status(404).json({ message: 'Invalid coupon code' });
  }

  if (coupon.expiresAt && coupon.expiresAt < new Date()) {
    return res.status(400).json({ message: 'Coupon expired' });
  }

  if (coupon.usedCount >= coupon.usageLimit) {
    return res.status(400).json({ message: 'Coupon usage limit reached' });
  }

  if (subtotal < coupon.minOrderValue) {
    return res.status(400).json({ message: `Minimum order: PKR ${coupon.minOrderValue}` });
  }

  const discountAmount = coupon.type === 'percent'
    ? Math.round(subtotal * coupon.value / 100)
    : coupon.value;

  res.json({
    valid: true,
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    discountAmount
  });
}));

// Admin CRUD
router.post('/', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const coupon = await Coupon.create(req.body);
  res.status(201).json(coupon);
}));

router.get('/', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.json(coupons);
}));

router.put('/:id', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }
  res.json(coupon);
}));

router.delete('/:id', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const coupon = await Coupon.findByIdAndDelete(req.params.id);
  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }
  res.json({ message: 'Deleted' });
}));

module.exports = router;
