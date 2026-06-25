const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Cart = require('../models/Cart');
const Product = require('../models/Product'); // Needed for live price
const Refund = require('../models/Refund');
const sendEmail = require('../utils/sendEmail');

// @desc    Create new order from cart
// @route   POST /api/orders
// @access  Private
const addOrderItems = asyncHandler(async (req, res) => {
    // 1. Get required data from body 
    const {
        paymentMethod,
        shippingAddress,
        shippingPrice,
        discountAmount,
        couponApplied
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
            color: item.color, // VARIANT SNAPSHOT
            size: item.size,   // VARIANT SNAPSHOT
            priceAtPurchase: price, // THE PRICE SNAPSHOT
            product: item.product,
        });

        // 4. Inventory Deduction (Stock Rollback)
        product.countInStock -= item.qty;
        await product.save();
    }

    // --- END CRITICAL LOGIC ---

    // 5. Create the Order Header
    const finalTotalPrice = itemsPrice + (Number(shippingPrice) || 0) - (Number(discountAmount) || 0);
    const order = await Order.create({
        user: req.user._id,
        shippingAddress,
        paymentMethod,
        itemsPrice,
        shippingPrice: Number(shippingPrice) || 0,
        discountAmount: Number(discountAmount) || 0,
        couponApplied: couponApplied || undefined,
        totalPrice: finalTotalPrice >= 0 ? finalTotalPrice : 0,
        status: 'Processing'
    });

    // 6. Save the Order Items (Snapshot)
    const savedOrderItems = orderItemsSnapshot.map(item => ({
        ...item,
        order: order._id,
    }));
    await OrderItem.insertMany(savedOrderItems);

    // 7. Clear the user's cart
    await Cart.deleteOne({ user: req.user._id});

    // 8. Trigger real-time Socket.io notification to admin
    const io = req.app.get('io');
    if (io) {
        io.to('admin_alerts').emit('new_order_alert', {
            orderId: order._id,
            totalPrice: order.totalPrice,
            customerName: req.user.name
        });
        io.emit('notification', {
            type: 'NEW_ORDER',
            message: `A new order of Rs. ${order.totalPrice} has been placed by ${req.user.name}.`
        });
    }

    // 9. Send order confirmation email to customer
    try {
        await sendEmail({
            email: req.user.email,
            subject: 'Order Confirmed - VocoMart',
            message: `Hello ${req.user.name},\n\nThank you for shopping at VocoMart! We have received your order.\n\nOrder ID: #${order._id}\nTotal Amount: Rs. ${order.totalPrice.toLocaleString()}\nPayment Method: ${order.paymentMethod}\nShipping Address: ${order.shippingAddress}\n\nTrack your order anytime using the following link:\n${process.env.FRONTEND_URL || 'http://localhost:5173'}/track?id=${order._id}\n\nWe will update you as soon as your package ships!`
        });
    } catch (emailErr) {
        console.error('Failed to send order confirmation email:', emailErr.message);
    }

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
        // IDOR / BOLA Prevention Check
        if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
            res.status(403);
            throw new Error('Not authorized to view this order');
        }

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
    const orders = await Order.find({ user: req.user._id }).populate('items');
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

// --- MARK AS DELIVERED (Admin Dashboard) ---
// @desc  Mark order as delivered
// @route PUT /api/orders/:id/deliver
// @access Private/Admin
const updateOrderToDelivered = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);

    if (order) {
        order.isDelivered = true;
        order.deliveredAt = Date.now();

        const updatedOrder = await order.save();
        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

// @desc    Get order tracking info by ID (Public)
// @route   GET /api/orders/:id/track
// @access  Public
const getOrderTrackingById = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    if (order) {
        const items = await OrderItem.find({ order: order._id });
        const refund = await Refund.findOne({ order: order._id });
        res.json({
            _id: order._id,
            totalPrice: order.totalPrice,
            isPaid: order.isPaid,
            paidAt: order.paidAt,
            isShipped: order.shippedAt ? true : false,
            shippedAt: order.shippedAt,
            isDelivered: order.isDelivered,
            deliveredAt: order.deliveredAt,
            courierService: order.courierService,
            trackingId: order.trackingId,
            createdAt: order.createdAt,
            items: items.map(item => ({
                name: item.name,
                qty: item.qty,
                image: item.image,
                color: item.color,
                size: item.size,
                priceAtPurchase: item.priceAtPurchase
            })),
            refund: refund ? {
                _id: refund._id,
                status: refund.status,
                reason: refund.reason,
                requestedMethod: refund.requestedMethod,
                proofImages: refund.proofImages,
                adminNote: refund.adminNote,
                requestedAt: refund.requestedAt,
                resolvedAt: refund.resolvedAt
            } : null
        });
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id
// @access  Private/Admin
const updateOrderStatus = asyncHandler(async (req, res) => {
    const order = await Order.findById(req.params.id);
    const { status, courierService, trackingId } = req.body;

    if (order) {
        order.status = status || order.status;
        
        if (status === 'Shipped') {
            order.shippedAt = Date.now();
            if (courierService) order.courierService = courierService;
            if (trackingId) order.trackingId = trackingId;
        } else if (status === 'Delivered') {
            order.isDelivered = true;
            order.deliveredAt = Date.now();
        } else if (status === 'Cancelled') {
            // Cancelled
        }

        const updatedOrder = await order.save();

        // Trigger Socket.io real-time alert to customer if socket exists
        const io = req.app.get('io');
        if (io) {
            io.emit('order_status_update', {
                orderId: order._id,
                status: order.status,
                isDelivered: order.isDelivered,
                deliveredAt: order.deliveredAt,
                shippedAt: order.shippedAt
            });
            io.emit('notification', {
                type: 'ORDER_STATUS',
                message: `Order #${order._id.toString().substring(0, 12)} status updated to ${order.status}.`
            });
        }

        // Send order status update email
        try {
            const populatedOrder = await order.populate('user', 'name email');
            if (populatedOrder.user && populatedOrder.user.email) {
                let statusMessage = `Hello ${populatedOrder.user.name},\n\nYour order #${order._id} status has been updated to: **${order.status}**.`;
                if (order.status === 'Shipped') {
                    statusMessage += `\n\nCourier Service: ${order.courierService || 'Standard Shipping'}\nTracking ID: ${order.trackingId || 'N/A'}\n\nYou can track the progress of your shipment on our tracking page.`;
                } else if (order.status === 'Delivered') {
                    statusMessage += `\n\nThank you for shopping with VocoMart! We hope you love your purchase. If you have any feedback, feel free to reply to this message.`;
                }

                statusMessage += `\n\nTrack your order here:\n${process.env.FRONTEND_URL || 'http://localhost:5173'}/track?id=${order._id}`;

                await sendEmail({
                    email: populatedOrder.user.email,
                    subject: `Order #${order._id.toString().substring(0, 8)} Status Update: ${order.status}`,
                    message: statusMessage
                });
            }
        } catch (emailErr) {
            console.error('Failed to send status update email:', emailErr.message);
        }

        res.json(updatedOrder);
    } else {
        res.status(404);
        throw new Error('Order not found');
    }
});

const getProfitLossStats = asyncHandler(async (req, res) => {
    // 1. Gross Revenue (Delivered orders)
    const deliveredOrders = await Order.find({ status: 'Delivered', paymentMethod: { $in: ['COD', 'Cash on Delivery'] } });
    const grossRevenue = deliveredOrders.reduce((sum, o) => sum + o.totalPrice, 0);

    // 2. Refunds Issued (Processed refunds)
    const processedRefunds = await Refund.find({ status: 'Processed' }).populate('order').populate('customer', 'name');
    const totalRefunds = processedRefunds.reduce((sum, r) => sum + (r.order ? r.order.totalPrice : 0), 0);

    // 3. Net Revenue
    const netRevenue = grossRevenue - totalRefunds;

    // 4. Pending Revenue (Processing/Shipped orders)
    const pendingOrders = await Order.find({ status: { $in: ['Processing', 'Shipped'] } });
    const pendingRevenue = pendingOrders.reduce((sum, o) => sum + o.totalPrice, 0);

    // 5. Lost Sales (Cancelled orders)
    const cancelledOrders = await Order.find({ status: 'Cancelled' });
    const lostSales = cancelledOrders.reduce((sum, o) => sum + o.totalPrice, 0);

    // 6. Refunds list for rendering details
    const refundsList = processedRefunds.map(r => ({
        orderId: r.order ? r.order._id : 'N/A',
        amount: r.order ? r.order.totalPrice : 0,
        date: r.resolvedAt || r.updatedAt,
        reason: r.reason,
        customerName: r.customer ? r.customer.name : 'Unknown'
    }));

    res.json({
        grossRevenue,
        totalRefunds,
        netRevenue,
        pendingRevenue,
        lostSales,
        refundsList
    });
});

const getFinancialReport = asyncHandler(async (req, res) => {
    const { from, to } = req.query;
    if (!from || !to) {
        res.status(400);
        throw new Error('Please specify "from" and "to" dates.');
    }

    const startDate = new Date(from);
    const endDate = new Date(to);
    endDate.setHours(23, 59, 59, 999);

    const orders = await Order.find({
        createdAt: {
            $gte: startDate,
            $lte: endDate
        }
    }).populate('user', 'name');

    const processedRefunds = await Refund.find({ status: 'Processed' });
    const refundedOrderIds = processedRefunds.map(r => r.order.toString());

    let csv = 'order_id,customer,date,status,items_total,shipping,discount,total,refunded\n';
    orders.forEach(o => {
        const dateStr = o.createdAt.toISOString().slice(0, 10);
        const customerName = o.user ? o.user.name : 'Unknown';
        const refundedAmount = refundedOrderIds.includes(o._id.toString()) ? o.totalPrice : 0;
        
        csv += `"${o._id}","${customerName}","${dateStr}","${o.status}",${o.itemsPrice},${o.shippingPrice},${o.discountAmount},${o.totalPrice},${refundedAmount}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=vocomart_financial_${from}_to_${to}.csv`);
    res.status(200).send(csv);
});

module.exports = {
    addOrderItems,
    getOrderById,
    updateOrderToShipped,
    updateOrderToDelivered,
    updateOrderStatus,
    getMyOrders,
    getOrders,
    getOrderTrackingById,
    getProfitLossStats,
    getFinancialReport
};