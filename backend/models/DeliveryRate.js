const mongoose = require('mongoose');

const deliveryRateSchema = mongoose.Schema({
    region: { // e.g., 'National', 'Local', or specific city/province
        type: String,
        required: true,
        unique: true
    },
    baseCharge: {
        type: Number,
        required: true,
        default: 0
    },
    freeShippingThreshold: { // If order total > this, shipping is free
        type: Number,
        default: 0
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('DeliveryRate', deliveryRateSchema);
