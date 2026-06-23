// File: backend/controllers/cartController.js
const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Product = require('../models/Product');

//@desc  Add item to cart
//@route POST /api/cart
//@access Private

const addToCart = asyncHandler(async (req, res) => {
    const { productId, qty, color, size } = req.body;

    // 1. Fetch the product to get details (Name, Image)
    const productData = await Product.findById(productId);

    if (!productData) {
        res.status(404);
        throw new Error('Product not found');
    }

    // 2. Check if User already has a cart
    let cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
        // 3. Check if product is already in cart
        const itemIndex = cart.cartItems.findIndex(p => p.product.toString() === productId);

        if (itemIndex > -1) {
            // Product exists, update quantity
            cart.cartItems[itemIndex].qty = qty;
        } else {
            // Product does not exist, push new item
            cart.cartItems.push({
                product: productId,
                name: productData.name,
                image: productData.image,
                qty: qty,
                color: color || '',
                size: size || ''
            });
        }
        await cart.save();
        res.json(cart);
    } else {
        // 4. No cart exists, create a new one
        const newCart = await Cart.create({
            user: req.user._id,
            cartItems: [{
                product: productId,
                name: productData.name,
                image: productData.image,
                qty: qty,
                color: color || '',
                size: size || ''
            }]
        });
        res.status(201).json(newCart);
    }
});

//@desc  Get User Cart (With Live Prices)
//@route GET /api/cart
//@access Private
const getCart = asyncHandler(async (req, res) => {
    const cart = await Cart.findOne({ user: req.user._id });

    if (cart) {
        // MANUAL POPULATION LOGIC (To get live Prices)
        // We will loop through items and attach the price from Product table
        // This solves the Price Anomaly

        let detailedCartItems = [];
        let totalPrice = 0;

        for (let item of cart.cartItems) {
            const product = await Product.findById(item.product);
            if (product) {
                detailedCartItems.push({
                    ...item.toObject(),
                    price: product.price, //LIVE PRICE
                    stock: product.countInStock
                });
                totalPrice += product.price * item.qty;
            }
        }

        res.json({
            _id: cart._id,
            user: cart.user,
            cartItems: detailedCartItems,
            totalPrice: totalPrice //Calculated on the fly
        });
    } else {
        res.json({ cartItems: [], totalPrice: 0});
    }
});

module.exports = {addToCart, getCart};