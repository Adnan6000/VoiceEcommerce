const asyncHandler = require('express-async-handler');
const ProductVariant = require('../models/ProductVariant');
const Product = require('../models/Product');

// @desc    Add a variant
const addVariant = asyncHandler(async (req, res) => {
    const { 
        product, 
        color, 
        unit_of_measure, 
        variant_value, 
        stock_quantity, 
        additional_price 
    } = req.body;

    const productExists = await Product.findById(product);
    if (!productExists) {
        res.status(404);
        throw new Error('Main Product not found');
    }

    const variant = await ProductVariant.create({
        product,
        color,
        unit_of_measure,
        variant_value,
        stock_quantity,
        additional_price
    });

    // Update Master Stock
    productExists.countInStock += Number(stock_quantity);
    await productExists.save();

    res.status(201).json(variant);
});

// @desc    Get variants
const getProductVariants = asyncHandler(async (req, res) => {
    const variants = await ProductVariant.find({ product: req.params.productId });
    res.json(variants);
});

module.exports = { addVariant, getProductVariants };