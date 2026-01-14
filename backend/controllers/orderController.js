const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Cart = require('../models/Cart');
const Product = require('../models/Product'); // Needed for live price

// @desc    Create new order from cart
// @route   POST /api/orders
// @access  Private
const addOrderItems = asyncHandler(async (req, res) => {
    // 1. Get required data from body 
    const {
        paymentMethod,
        shippingAddress,
    } = req.body;

    // 2. Fetch the user's current cart
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart || cart.cartItems.length === 0) {
        res.status(400);
        throw new Error('No items in cart to place order');
    }

    // 3. Calculate total price and prepare snapshot
    let itemsPrice = 0;
    const orderItemsSnapshot = [];

    // --- CRITICAL LOGIC: Price Freeze and Stock Check ---
    for (const item of cart.cartItems) {
        const product = await Product.findById(item.product);

        if (!product || product.countInStock < item.qty) {
            res.status(400);
            throw new Error(`Insufficient stock for ${item.name}. Available: ${product.countInStock}`);
        }

        // Calculate price and create snapshot entry
        const price = product.price;
        itemsPrice += price * item.qty;

        orderItemsSnapshot.push({
            name: item.name,
            qty: item.qty,
            image: item.image,
            priceAtPurchase: price, // THE PRICE SNAPSHOT
            product: item.product,
            // Note: Variant logic is simplified to Product for now, will link to Variant later
        });

        // 4. Inventory Deduction (Stock Rollback)
        product.countInStock -= item.qty;
        await product.save();
    }

    // --- END CRITICAL LOGIC ---

    // 5. Create the Order Header
    const order = await Order.create({
        user: req.user._id,
        shippingAddress,
        paymentMethod,
        totalPrice: itemsPrice,
        // Default courier is TCS
    });

    // 6. Save the Order Items (Snapshot)
    const savedOrderItems = orderItemsSnapshot.map(item => ({
        ...item,
        order: order._id,
    }));
    await OrderItem.insertMany(savedOrderItems);

    // 7. Clear the user's cart
    await Cart.deleteOne({ user: req.user._id});

    res.status(201).json(order);

});

// @desc   Get order by ID
// @route  GET /api/orders/:id
// @access Private
const getOrderById = asyncHandler(async (req, res) => {
    // Populate user details and the order items
    const order = await Order.findById(req.params.id)
        .populate('user', 'name email');
    
    if (order) {
        // FInd the separate items
        const items = await OrderItem.find({ order: order._id});

        res.json({ 
            ...order.toObject(),
            items: items  // Attach items for the frontend receipt
        });
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

// --- ADMIN LOGISTICS MANAGEMENT ---

// @desc   Update order to shipped (Admin only)
// @route  PUT /api/orders/:id/ship
// @access Private/Admin
const updateOrderToShipped = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    const { courierService, trackingId } = req.body; //Admin input

    if (order) {
        order.isDelivered = false; // Not delivered yet, just shipped
        order.courierService = courierService || order.courierService;
        order.trackingId = trackingId; // <--- This enables tracking transparency!
        order.shippedAt = Date.now();

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

// --- MY ORDERS (Profile page) ---
// @desc  Get logged in user orders
// @route  GET /api/orders/myorders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({ user: req.user._id});
    res.json(orders);
});

// --- ALL ORDERS (Admin Dashboard) ---
// @desc  Get all orders
// @route  GET /api/orders
// @access Private/Admin
const getOrders = asyncHandler(async (req, res) => {
    const orders = await Order.find({}).populate('user', 'id name');
    res.json(orders);
});

module.exports = {
    addOrderItems,
    getOrderById,
    updateOrderToShipped,
    getMyOrders,
    getOrders
};