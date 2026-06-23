const asyncHandler = require('express-async-handler');
const RefundPolicy = require('../models/RefundPolicy');
const Refund = require('../models/Refund');
const Order = require('../models/Order');
const OrderItem = require('../models/OrderItem');
const Product = require('../models/Product');

// @desc    Get active refund policy
// @route   GET /api/refund/policy
// @access  Public
const getRefundPolicy = asyncHandler(async (req, res) => {
    let policy = await RefundPolicy.findOne({ isActive: true }).populate('nonRefundableCategories', 'name');
    if (!policy) {
        // Fallback default policy if none configured in DB
        policy = await RefundPolicy.create({
            policyText: 'Standard Refund Policy: Items can be returned within 7 days of delivery.',
            returnWindowDays: 7,
            refundMethods: ['Store Credit', 'Bank Transfer', 'Cash on Delivery Reversal'],
            nonRefundableCategories: [],
            requiresProof: true,
            isActive: true
        });
    }
    res.json(policy);
});

// @desc    Upsert refund policy (Admin only)
// @route   PUT /api/refund/policy
// @access  Private/Admin
const updateRefundPolicy = asyncHandler(async (req, res) => {
    const { policyText, returnWindowDays, refundMethods, nonRefundableCategories, requiresProof } = req.body;

    let policy = await RefundPolicy.findOne({ isActive: true });

    if (policy) {
        policy.policyText = policyText !== undefined ? policyText : policy.policyText;
        policy.returnWindowDays = returnWindowDays !== undefined ? Number(returnWindowDays) : policy.returnWindowDays;
        policy.refundMethods = refundMethods !== undefined ? refundMethods : policy.refundMethods;
        policy.nonRefundableCategories = nonRefundableCategories !== undefined ? nonRefundableCategories : policy.nonRefundableCategories;
        policy.requiresProof = requiresProof !== undefined ? requiresProof : policy.requiresProof;
        await policy.save();
    } else {
        policy = await RefundPolicy.create({
            policyText,
            returnWindowDays: Number(returnWindowDays) || 7,
            refundMethods: refundMethods || ['Store Credit'],
            nonRefundableCategories: nonRefundableCategories || [],
            requiresProof: requiresProof !== undefined ? requiresProof : true,
            isActive: true
        });
    }

    const populatedPolicy = await RefundPolicy.findById(policy._id).populate('nonRefundableCategories', 'name');
    res.json(populatedPolicy);
});

// @desc    Create refund request (Customer)
// @route   POST /api/refund/request
// @access  Private
const createRefundRequest = asyncHandler(async (req, res) => {
    const { orderId, reason, proofImages, requestedMethod } = req.body;

    if (!orderId || !reason || !requestedMethod) {
        res.status(400);
        throw new Error('Please fill in all required fields');
    }

    // 1. Find Order
    const order = await Order.findById(orderId).populate('user', 'name email');
    if (!order) {
        res.status(404);
        throw new Error('Order not found');
    }

    // 2. Validate Ownership
    if (order.user._id.toString() !== req.user._id.toString() && !req.user.isAdmin) {
        res.status(403);
        throw new Error('Not authorized to request refund for this order');
    }

    // 3. Check Order status - must be Delivered
    if (!order.isDelivered || order.status !== 'Delivered') {
        res.status(400);
        throw new Error('Refunds can only be requested for fully delivered orders');
    }

    // 4. Fetch Policy Settings
    const policy = await RefundPolicy.findOne({ isActive: true }) || {
        returnWindowDays: 7,
        requiresProof: true,
        nonRefundableCategories: []
    };

    // 5. Verify return window
    const deliveredAt = order.deliveredAt || order.updatedAt;
    const diffTime = Math.abs(new Date() - new Date(deliveredAt));
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays > policy.returnWindowDays) {
        res.status(400);
        throw new Error(`The return window for this order has expired (${policy.returnWindowDays} days limit exceeded)`);
    }

    // 6. Check proof requirement
    if (policy.requiresProof && (!proofImages || proofImages.length === 0)) {
        res.status(400);
        throw new Error('Please upload at least one image as proof of purchase/issue');
    }

    // 7. Check for non-refundable categories
    const orderItems = await OrderItem.find({ order: order._id }).populate({
        path: 'product',
        populate: { path: 'category' }
    });

    const nonRefundableCategoryIds = (policy.nonRefundableCategories || []).map(id => id.toString());

    for (const item of orderItems) {
        if (item.product && item.product.category) {
            const catId = item.product.category._id.toString();
            if (nonRefundableCategoryIds.includes(catId)) {
                res.status(400);
                throw new Error(`This order contains items from "${item.product.category.name}" which is a non-refundable category`);
            }
        }
    }

    // 8. Ensure no duplicate pending or approved requests for this order
    const existingRefund = await Refund.findOne({ order: order._id, status: { $in: ['Pending', 'Approved', 'Processed'] } });
    if (existingRefund) {
        res.status(400);
        throw new Error('A refund request has already been submitted for this order');
    }

    // 9. Save Request
    const refund = await Refund.create({
        order: order._id,
        customer: req.user._id,
        reason,
        proofImages: proofImages || [],
        requestedMethod,
        status: 'Pending'
    });

    res.status(201).json(refund);
});

// @desc    Get refund requests (Admin only)
// @route   GET /api/refund/requests
// @access  Private/Admin
const getRefundRequests = asyncHandler(async (req, res) => {
    const { status } = req.query;
    const filter = {};
    if (status) {
        filter.status = status;
    }

    const requests = await Refund.find(filter)
        .populate('customer', 'name email')
        .populate('order', 'totalPrice isPaid createdAt');
    
    res.json(requests);
});

// @desc    Update refund request status (Admin only)
// @route   PATCH /api/refund/requests/:id
// @access  Private/Admin
const updateRefundRequest = asyncHandler(async (req, res) => {
    const { status, adminNote } = req.body;
    const refund = await Refund.findById(req.params.id)
        .populate('customer', 'name email')
        .populate('order', 'totalPrice');

    if (!refund) {
        res.status(404);
        throw new Error('Refund request not found');
    }

    refund.status = status || refund.status;
    refund.adminNote = adminNote !== undefined ? adminNote : refund.adminNote;

    if (['Approved', 'Rejected', 'Processed'].includes(status)) {
        refund.resolvedAt = Date.now();
    }

    const updatedRefund = await refund.save();

    // Trigger Socket.io real-time alert to customer if socket exists
    const io = req.app.get('io');
    if (io) {
        // Emit to room for this specific user / customer
        io.to(`user_${refund.customer._id}`).emit('refund_status_update', {
            refundId: refund._id,
            orderId: refund.order._id,
            status: refund.status,
            adminNote: refund.adminNote
        });
        
        // Broadcast notification globally or to admin alerts room
        io.emit('notification', {
            type: 'REFUND_UPDATE',
            message: `Refund request for order #${refund.order._id.toString().substring(0, 12)} has been ${refund.status.toLowerCase()}.`
        });
    }

    res.json(updatedRefund);
});

module.exports = {
    getRefundPolicy,
    updateRefundPolicy,
    createRefundRequest,
    getRefundRequests,
    updateRefundRequest
};
