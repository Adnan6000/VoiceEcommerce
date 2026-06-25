// File: backend/models/Coupon.js
const mongoose = require('mongoose');

const CouponSchema = new mongoose.Schema({
  code:          { type: String, unique: true, uppercase: true, trim: true },
  type:          { type: String, enum: ['percent', 'fixed'], required: true },
  value:         { type: Number, required: true },
  minOrderValue: { type: Number, default: 0 },
  usageLimit:    { type: Number, default: 100 },
  usedCount:     { type: Number, default: 0 },
  expiresAt:     { type: Date },
  isActive:      { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Coupon', CouponSchema);
