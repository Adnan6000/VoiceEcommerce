const mongoose = require('mongoose');

const deliveryZoneSchema = mongoose.Schema({
    zoneName: {
        type: String,
        required: true,
        trim: true
    },
    cities: [{
        type: String,
        required: true,
        trim: true,
        lowercase: true
    }],
    baseRate: {
        type: Number,
        required: true,
        default: 0
    },
    perKgRate: {
        type: Number,
        required: true,
        default: 0
    },
    estimatedDays: {
        type: Number,
        required: true,
        default: 3
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('DeliveryZone', deliveryZoneSchema);
