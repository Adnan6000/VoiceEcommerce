// File: backend/models/Supplier.js

const mongoose = require('mongoose');

const supplierSchema = mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    contact_person: { 
        type: String
    },
    phone: {
        type: String, 
        required: true
    },
    email: {
        type: String
    },
    address: { // <--- Added for documentation/logistics purposes
        type: String,
        required: true
    },
    is_self_manufacturing: {
        type: Boolean,
        default: false
    },
    brand_name: {
        type: String
    } 
},
    {
        timestamps: true  
});

module.exports = mongoose.model('Supplier', supplierSchema);