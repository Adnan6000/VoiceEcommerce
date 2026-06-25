// File: backend/models/Review.js
const mongoose = require('mongoose');
const { ObjectId } = mongoose.Schema.Types;

const ReviewSchema = new mongoose.Schema({
  product:            { type: ObjectId, ref: 'Product', required: true },
  user:               { type: ObjectId, ref: 'User', required: true },
  rating:             { type: Number, min: 1, max: 5, required: true },
  title:              { type: String },
  body:               { type: String },
  isApproved:         { type: Boolean, default: false },
  isVerifiedPurchase: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Review', ReviewSchema);
