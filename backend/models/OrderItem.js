// File: backend/models/OrderItem.js
const mongoose = require('mongoose');

const orderItemSchema = mongoose.Schema({
    order: { // FK to the main order receipt
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Order',
    },
    product: { // FK to the Product (for name reference)
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Product',    
    },
    variant: { // FK to the specific size/color variant
        type: mongoose.Schema.Types.ObjectId,
        required: false, // optional if product has no variants
        ref: 'ProductVariant',
    },
    name: { type: String, required: true},
    image: { type: String, required: true },
    qty: { type: Number, required: true },
    color: { type: String, required: false },
    size: { type: String, required: false },
    // CRITICAL: Price is frozen here. Solves the Update Anomaly.
    priceAtPurchase: { 
        type: Number,
        required: true,
    },
},{ 
    timestamps: true,
});

module.exports = mongoose.model('OrderItem', orderItemSchema);