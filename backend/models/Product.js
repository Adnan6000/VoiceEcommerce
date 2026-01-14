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
        required: true,
        ref: 'Category'
    },
    // 3. LINK TO SUPPLIER (Source of Product)
    supplier: { //Source (Anomaly Fix)
        type: mongoose.Schema.Types.ObjectId,
        required: true,
        ref: 'Supplier'
    },
    // 4. CORE PRODUCT DETAILS
    name: {
        type: String,
        required: true
    },
    image: {
        type: String,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    brand: { // e.g., "Apple", or "Samsung"
        type: String,
        required: true,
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
    // 7. VOICE LOGIC (For Jarvis)
    voice_Keywords: [String], // Array of words like ["Kicks", "Joggers"]
    search_hits: {// To rank popular items
        type: Number,
        default: 0
    }
    // 8. SOCIAL PROOF
    // rating: {
    //     type: Number,
    //     required: true,
    //     default: 0
    // }
}, {
    timestamps: true
});

module.exports = mongoose.model('Product', productSchema);