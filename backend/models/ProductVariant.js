// File: backend/models/ProductVariant.js

const mongoose = require('mongoose');

const productVariantSchema = mongoose.Schema({
    product: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Product'
    },
    color: { type: String, required: false }, // Optional (e.g., for food)

    // Solves supervisor's concern: Size vs Liters vs MG
    unit_of_measure: {
        type: String,
        required: true,
        enum: ['Size', 'Liters', 'MG', 'Quantity'], // Enforcing valid units
        default: 'Size'
    },

    variant_value: { 
        type: String, 
        required: true 
    }, // e.g., "Large", "500ml", "1kg"

    stock_quantity: {
        type: Number,
        required: true,
        default: 0
    },

    // Optional: If a specific variant costs more (e.g., XL is more Expensive)
    additional_price: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('ProductVariant', productVariantSchema);