// File: backend/models/Product.js
const mongoose = require('mongoose');

const productSchema = mongoose.Schema({
    // 1. LINK TO ADIN (Who added this?)
    user: { // Who added this product?
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'User'
    },
    // 2. LINK TO CATEGORY (Grouping)
    category: {
        type: mongoose.Schema.Types.ObjectId,
        required: false,
        ref: 'Category'
    },
    subcategory: {
        type: String,
        required: false,
        default: ''
    },
    // 3. LINK TO SUPPLIER (Source of Product)
    supplier: { //Source (Anomaly Fix)
        type: mongoose.Schema.Types.ObjectId,
        required: false,
        ref: 'Supplier'
    },
    // 4. CORE PRODUCT DETAILS
    name: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: false,
        default: 'https://via.placeholder.com/400'
    },
    images: [{
        type: String
    }],
    description: {
        type: String,
        required: false,
        default: ''
    },
    brand: { // e.g., "Apple", or "Samsung"
        type: String,
        required: false,
        default: 'VocoMart'
    },
    // 5. PRICE LOGIC (ERP Standard)
    cost_price: { // What BUSINESS pays (Hidden from Customer)
        type: Number,
        required: true,
        default: 0
    },
    price: { // What CUSTOMER pays (Selling Price)
        type: Number,
        required: true,
        default: 0
    },
    // 6. INVENTORY (Stock Management)
    // IMPORTANT: The countInStock logic will be moved/managed by the ProductVariant Model later.
    //For now, keep a simple placeholder.
    countInStock: {
        type: Number,
        required: true,
        default: 0
    },
    // 7. VOICE LOGIC
    voice_Keywords: [String], // Array of words like ["Kicks", "Joggers"]
    search_hits: { // To rank popular items
        type: Number,
        default: 0
    },
    // 8. SOCIAL PROOF
    rating: {
        type: Number,
        required: true,
        default: 0
    },
    numReviews: {
        type: Number,
        required: true,
        default: 0
    },
    
    // 8. VARIANTS (Sizes & Colors) 
    colors: [{
        type: String
    }],
    sizes: [{
        type: String    
    }],
    variants: [{
        color: { type: String },
        size: { type: String },
        additionalPrice: { type: Number, default: 0 },
        stock: { type: Number, default: 0 },
        sku: { type: String }
    }],
    reviews: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: 'User'
        },
        name: { type: String, required: true },
        rating: { type: Number, required: true },
        comment: { type: String, required: true },
        mediaUrl: { type: String, default: '' },
        createdAt: { type: Date, default: Date.now }
    }],
    specifications: [{
        key: { type: String, required: true },
        value: { type: String, required: true }
    }],
    isActive: {
        type: Boolean,
        default: true
    },
    comparePrice: {
        type: Number
    },
    tags: [String],
    saleExpiry: {
        type: Date
    },
    lowStockThreshold: {
        type: Number,
        default: 10
    },
    avgRating: {
        type: Number,
        default: 0
    },
    reviewCount: {
        type: Number,
        default: 0
    },
    metaTitle: {
        type: String,
        default: ''
    },
    metaDescription: {
        type: String,
        default: ''
    },
    slug: {
        type: String,
        default: ''
    },
    isSale: {
        type: Boolean,
        default: false
    },
    originalPrice: {
        type: Number,
        default: 0
    },
    salePrice: {
        type: Number,
        default: 0
    },
    featured: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);