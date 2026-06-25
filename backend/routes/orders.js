// File: backend/routes/orders.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');
const { protect: isAuth, admin: isAdmin } = require('../middleware/authMiddleware');
const asyncHandler = require('express-async-handler');

// POST /api/orders (auth)
router.post('/', isAuth, asyncHandler(async (req, res) => {
  const {
    items,
    shippingAddress,
    paymentMethod,
    couponCode,
    couponDiscount = 0,
    subtotal,
    total,
    shippingCost = 0
  } = req.body;

  if (!items || items.length === 0) {
    res.status(400);
    throw new Error('No order items');
  }

  // Atomically decrement stock for each item & create snap items
  const orderItemsSnapshot = [];
  for (const item of items) {
    // Decrement top-level countInStock and stock atomically
    const qty = Number(item.qty || item.quantity || 1);
    const product = await Product.findByIdAndUpdate(
      item.product || item._id,
      { $inc: { countInStock: -qty, stock: -qty } },
      { new: true }
    );

    orderItemsSnapshot.push({
      name: item.name,
      qty,
      image: item.image,
      color: item.selectedColor || item.color || '',
      size: item.selectedSize || item.size || '',
      priceAtPurchase: item.price,
      product: item.product || item._id
    });
  }

  // Create order
  const order = new Order({
    user: req.user._id,
    shippingAddress,
    paymentMethod,
    totalPrice: total,
    itemsPrice: subtotal,
    discountAmount: couponDiscount,
    couponCode,
    couponDiscount,
    subtotal,
    shippingCost,
    status: 'Processing',
    statusHistory: [{
      status: 'Processing',
      note: 'Order placed successfully',
      updatedAt: new Date()
    }]
  });

  const createdOrder = await order.save();

  // Save order items snapshot
  const savedItems = orderItemsSnapshot.map(i => ({
    ...i,
    order: createdOrder._id
  }));
  await OrderItem.insertMany(savedItems);

  // Increment usedCount for coupon if code was provided
  if (couponCode) {
    await Coupon.findOneAndUpdate(
      { code: couponCode.toUpperCase() },
      { $inc: { usedCount: 1 } }
    );
  }

  // Socket notification
  const io = req.app.get('io');
  if (io) {
    io.to('admin_alerts').emit('new_order_alert', {
      orderId: createdOrder._id,
      totalPrice: createdOrder.totalPrice,
      customerName: req.user.name
    });
  }

  res.status(201).json(createdOrder);
}));

// GET /api/orders/export (admin - CSV)
router.get('/export', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const { status, from, to, city } = req.query;
  let filter = {};
  if (status) filter.status = status;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  if (city) filter['shippingAddress.city'] = { $regex: city, $options: 'i' };
  const orders = await Order.find(filter).populate('user', 'name email');
  
  const ordersWithItems = await Promise.all(orders.map(async o => {
    const items = await OrderItem.find({ order: o._id });
    return { ...o.toObject(), items };
  }));

  const rows = ordersWithItems.map(o => [
    o._id,
    o.user?.name || 'Guest',
    o.user?.email || 'N/A',
    o.items?.map(i => `${i.name}x${i.qty}`).join(' | ') || 'N/A',
    o.totalPrice || o.total || 0,
    o.status,
    o.shippingAddress?.city || 'N/A',
    o.createdAt.toISOString().split('T')[0]
  ].join(','));
  const csv = ['OrderID,Customer,Email,Items,Total,Status,City,Date', ...rows].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename=orders.csv');
  res.send(csv);
}));

// GET /api/orders/myorders (auth)
router.get('/myorders', isAuth, asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id });
  // Attach items to each order
  const ordersWithItems = await Promise.all(orders.map(async o => {
    const items = await OrderItem.find({ order: o._id });
    return { ...o.toObject(), items };
  }));
  res.json(ordersWithItems);
}));

// GET /api/orders/:id (auth)
router.get('/:id', isAuth, asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id).populate('user', 'name email');
  if (order) {
    if (order.user?._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }
    const items = await OrderItem.find({ order: order._id });
    res.json({ ...order.toObject(), items });
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
}));

// PUT /api/orders/:id/status (admin)
router.put('/:id/status', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await Order.findById(req.params.id);
  if (order) {
    order.status = status;
    order.statusHistory.push({ status, note, updatedAt: new Date() });
    
    if (status === 'Shipped') {
      order.shippedAt = new Date();
    } else if (status === 'Delivered') {
      order.isDelivered = true;
      order.deliveredAt = new Date();
      order.isPaid = true;
      order.paidAt = new Date();
    }
    
    await order.save();
    res.json(order);
  } else {
    res.status(404);
    throw new Error('Order not found');
  }
}));

// GET /api/orders (admin)
router.get('/', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const orders = await Order.find({}).populate('user', 'name');
  const ordersWithItems = await Promise.all(orders.map(async o => {
    const items = await OrderItem.find({ order: o._id });
    return { ...o.toObject(), items };
  }));
  res.json(ordersWithItems);
}));

module.exports = router;
