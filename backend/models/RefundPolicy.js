const mongoose = require('mongoose');

const refundPolicySchema = mongoose.Schema({
    policyText: {
        type: String,
        required: true,
        default: 'Standard VocoMart Refund Policy: Items can be returned within 7 days of delivery.'
    },
    returnWindowDays: {
        type: Number,
        required: true,
        default: 7
    },
    refundMethods: [{
        type: String,
        enum: ['Store Credit', 'Bank Transfer', 'Cash on Delivery Reversal', 'Cash'],
        default: 'Store Credit'
    }],
    nonRefundableCategories: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category'
    }],
    requiresProof: {
        type: Boolean,
        default: true
    },
    isActive: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('RefundPolicy', refundPolicySchema);
