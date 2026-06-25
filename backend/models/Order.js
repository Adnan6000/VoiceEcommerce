// File: backend/models/Order.js

const mongoose = require('mongoose');

const orderSchema = mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    // The total amount calculated when the order was placed
    totalPrice: {
        type: Number,
        required: true,
        default: 0.0,
    },
    // --- Financial & Profit/Loss Tracking ---
    itemsPrice: {
        type: Number,
        default: 0.0
    },
    taxPrice: {
        type: Number,
        default: 0.0
    },
    shippingPrice: {
        type: Number,
        default: 0.0
    },
    discountAmount: {
        type: Number,
        default: 0.0
    },
    couponApplied: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Coupon'
    },
    totalCostPrice: { // The sum of COGS for all items in this order
        type: Number,
        default: 0.0
    },
    profitMargin: { // Revenue minus Cost
        type: Number,
        default: 0.0
    },
    // --- Shipping & Logistics (Transparency) ---
    shippingAddress: { // The address for this specific order
        name: { type: String },
        email: { type: String },
        phone: { type: String },
        address: { type: String, required: true },
        city: { type: String, required: true },
        postalCode: { type: String, required: true },
        country: { type: String, required: true },
        gps_coordinates: { type: String }, // For logistics/tracking apps    
    },
    courierService: { // The company handling the shipment
        type: String,
        enum: ['TCS', 'Leopards', 'M&P', 'Self'], // Enforcing valid couriers
        default: 'TCS'   
    },
    trackingId: { // The unique number for the courier
        type: String,
        required: false, // Optional until Admin ships it 
        default: ''    
    },
    // --- Status & Payents ---
    paymentMethod: {
        type: String,
        required: true,
        default: 'COD', // Default is Cash on Delivery
    },
    status: {
        type: String,
        required: true,
        enum: ['Processing', 'Shipped', 'Delivered', 'Cancelled'],
        default: 'Processing'
    },
    isPaid: {
        type: Boolean,
        required: true,
        default: false,
    },
    paidAt: {
        type: Date,
    },
    isDelivered: {
        type: Boolean,
        required: true,
        default: false,
    },
    deliveredAt: {
        type: Date,
    },
    shippedAt: {
        type: Date,
    },
    statusHistory: [{
        status: { type: String },
        updatedAt: { type: Date, default: Date.now },
        note: { type: String }
    }],
    couponCode: {
        type: String
    },
    couponDiscount: {
        type: Number,
        default: 0
    },
    subtotal: {
        type: Number
    },
    shippingCost: {
        type: Number,
        default: 0
    }
},{
        timestamps: true,
        toJSON: { virtuals: true},
        toObject: { virtuals: true}
});

//  Order Items are stored separately (OrderItems Model) but referenced here
orderSchema.virtual ('items', {
    ref: 'OrderItem',
    localField: '_id',
    foreignField: 'order',
});


module.exports = mongoose.model('Order', orderSchema);