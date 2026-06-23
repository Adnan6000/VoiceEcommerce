// File: backend/models/Cart.js
const mongoose = require('mongoose');
const cartSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User',
        unique: true //One user, One cart
    },

    cartItems: [
        {
            product: {
                type: mongoose.Schema.Types.ObjectId,
                required: true,
                ref: 'Product'
            },
            name: { type: String, required: true },
            image: { type: String, required: true },
            color: { type: String, required: false }, // VARIANT
            size: { type: String, required: false },  // VARIANT
            // No PRICE HERE (To avoid anomaly if product price changes)
            qty: { 
                type: Number,
                required: true,
                default: 1
            }
        }
    ],
    couponApplied: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coupon',
        default: null
    },
    discountAmount: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Cart', cartSchema);