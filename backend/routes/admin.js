// File: backend/routes/admin.js
const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');
const { protect: isAuth, admin: isAdmin } = require('../middleware/authMiddleware');
const asyncHandler = require('express-async-handler');

// All routes protected by isAuth and isAdmin middleware
router.use(isAuth, isAdmin);

// GET /api/admin/stats
router.get('/stats', asyncHandler(async (req, res) => {
  const startOfToday = new Date();
  startOfToday.setHours(0,0,0,0);

  const [revenueResult, ordersToday, totalCustomers, lowStockCount] = await Promise.all([
    Order.aggregate([
      { $match: { status: 'Delivered', paymentMethod: { $in: ['COD', 'Cash on Delivery'] } } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]),
    Order.countDocuments({ createdAt: { $gte: startOfToday } }),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments({ $expr: { $lte: ['$countInStock', '$lowStockThreshold'] }, isActive: true })
  ]);

  res.json({
    totalRevenue: revenueResult[0]?.total || 0,
    ordersToday,
    totalCustomers,
    lowStockCount
  });
}));

// GET /api/admin/revenue-chart?range=7d|30d|90d
router.get('/revenue-chart', asyncHandler(async (req, res) => {
  const days = req.query.range === '90d' ? 90 : req.query.range === '30d' ? 30 : 7;
  const since = new Date();
  since.setDate(since.getDate() - days);

  const data = await Order.aggregate([
    { $match: { createdAt: { $gte: since }, status: 'Delivered', paymentMethod: { $in: ['COD', 'Cash on Delivery'] } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, revenue: { $sum: '$totalPrice' } } },
    { $sort: { _id: 1 } }
  ]);

  res.json(data.map(d => ({ date: d._id, revenue: d.revenue })));
}));

// GET /api/admin/top-products
router.get('/top-products', asyncHandler(async (req, res) => {
  const OrderItem = require('../models/OrderItem');
  const data = await OrderItem.aggregate([
    { $group: { _id: '$product', name: { $first: '$name' }, image: { $first: '$image' }, units: { $sum: '$qty' }, revenue: { $sum: { $multiply: ['$priceAtPurchase', '$qty'] } } } },
    { $sort: { units: -1 } },
    { $limit: 10 }
  ]);
  res.json(data);
}));

// GET /api/admin/users
router.get('/users', asyncHandler(async (req, res) => {
  const { search, page = 1, limit = 20 } = req.query;
  let filter = { role: 'customer' };
  if (search) {
    filter.$or = [
      { name: { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } }
    ];
  }

  const users = await User.find(filter, '-password')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  const withStats = await Promise.all(users.map(async u => {
    const [orderCount, spendResult] = await Promise.all([
      Order.countDocuments({ user: u._id }),
      Order.aggregate([
        { $match: { user: u._id, status: { $ne: 'Cancelled' } } },
        { $group: { _id: null, total: { $sum: '$totalPrice' } } }
      ])
    ]);
    return {
      ...u.toObject(),
      orderCount,
      totalSpend: spendResult[0]?.total || 0
    };
  }));

  const total = await User.countDocuments(filter);
  res.json({ users: withStats, total });
}));

// PUT /api/admin/users/:id/block
router.put('/users/:id/block', asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }
  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({ isBlocked: user.isBlocked });
}));

module.exports = router;
