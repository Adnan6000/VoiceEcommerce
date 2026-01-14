// backend/controllers/productController.js
const asyncHandler = require('express-async-handler');
const Product = require('../models/Product');

// @desc    Create a new product
// @route   POST /api/products
// @access  Private/Admin

const createProduct = asyncHandler(async (req, res) => {
    // 1. GET all data from the frontend
    const {
        name,
        price,
        cost_price,
        description,
        image,
        brand,
        category, // This is Category ID
        supplier, // This is Supplier ID
        countInStock,
        voice_keywords
    } = req.body;

    // 2. Simple validation
    if (!name || !price || !cost_price || !category || !supplier) {
        res.status(400);
        throw new Error('Please fill all required fields, including Supplier IDs');
    }

    // 3. Create the product linked to Admin, Category, and Supplier
    const product = new Product({
        name,
        price,
        cost_price,
        user: req.user._id, // The Admin logged in
        image,
        brand,
        category,
        supplier,
        countInStock,
        numReviews: 0,
        description,
        voice_keywords
    });

    const createdProduct = await product.save();
    res.status(201).json(createdProduct);
});

// --- DELETE PRODUCT ---
// @desc   Delete a product
// @route  DELETE /api/products/:id
// @access Private/Admin
const deleteProduct = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);
    if (product) {
        await product.deleteOne(); // Removes from DB
        res.json({message: 'Product removed'});
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

// --- UPDATE PRODUCT ---
// @desc  Update a product
// @route PUT /api/products/:id
// @access Private/Admin
const updateProduct = asyncHandler(async (req, res) => {
    const { name, price, description, image, brand, category, countInStock, voice_keywords } = req.body;
    const product = await Product.findById(req.params.id);
    
    if (product) {
        product.name = name || product.name;
        product.price = price || product.price;
        product.description = description || product.description;
        product.image = image || product.image;
        product.brand = brand || product.brand;
        product.category = category || product.category;
        product.countInStock = countInStock || product.countInStock;
        Product.voice_keywords = voice_keywords || product.voice_keywords;

        const updatedProduct = await product.save();
        res.json(updatedProduct);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});
// @desc  Get all products
// @route GET /api/products
// @access Public
const getProducts = asyncHandler(async (req, res) => {
    // THIS IS THE VOICE SEARCH LOGIC
    const keyword = req.query.keyword ?{
        name: {
            $regex: req.query.keyword, // Matches Partial words
            $options: 'i' // Case insensitive
        }
    } : {};
    // Populate replaces the ID with the actual Name (e.g., instead of "65a...", it shows "Electronics")
    const products = await Product.find({})
        .populate('category', 'name voice_alias')
        .populate('supplier', 'name brand_name');
    
    res.json(products);
});

// @desc   Get single product by ID
// @route  GET /api/products/:id
// @access Public
const getProductById = asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id)
        .populate('category', 'name')
        .populate('supplier', 'name brand_name');
    
    if (product) {
        res.json(product);
    } else {
        res.status(404);
        throw new Error('Product not found');
    }
});

module.exports = {
    createProduct,
    getProducts,
    getProductById,
    deleteProduct, // Exported
    updateProduct // Exported
};