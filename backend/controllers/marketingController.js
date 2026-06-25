const asyncHandler = require('express-async-handler');
const Banner = require('../models/Banner');
const Announcement = require('../models/Announcement');
const Order = require('../models/Order');
const User = require('../models/User');

// --- Announcement bar endpoints ---

// @desc    Get active announcement bar
// @route   GET /api/marketing/announcements
// @access  Public
const getAnnouncement = asyncHandler(async (req, res) => {
    const announcement = await Announcement.findOne({ isActive: true });
    res.json(announcement || { text: 'Welcome to VocoMart Pakistan! Enjoy Voice Shopping.', link: '' });
});

// @desc    Create or update announcement bar
// @route   PUT /api/marketing/announcements
// @access  Private/Admin
const upsertAnnouncement = asyncHandler(async (req, res) => {
    const { text, link, isActive } = req.body;

    if (!text) {
        res.status(400);
        throw new Error('Announcement text is required');
    }

    let announcement = await Announcement.findOne({});
    if (announcement) {
        announcement.text = text;
        announcement.link = link !== undefined ? link : announcement.link;
        announcement.isActive = isActive !== undefined ? isActive : announcement.isActive;
        await announcement.save();
    } else {
        announcement = await Announcement.create({
            text,
            link: link || '',
            isActive: isActive !== undefined ? isActive : true
        });
    }

    res.json(announcement);
});

// --- Banner Slider endpoints ---

// @desc    Get all promotional banners
// @route   GET /api/marketing/banners
// @access  Public
const getBanners = asyncHandler(async (req, res) => {
    const banners = await Banner.find({}).sort({ displayOrder: 1 });
    res.json(banners);
});

// @desc    Create a promotional banner
// @route   POST /api/marketing/banners
// @access  Private/Admin
const createBanner = asyncHandler(async (req, res) => {
    const { imageUrl, videoUrl, title, subtitle, ctaText, ctaLink, displayOrder } = req.body;

    if ((!imageUrl && !videoUrl) || !title) {
        res.status(400);
        throw new Error('Image URL or Video URL, and Banner Title are required');
    }

    const banner = await Banner.create({
        imageUrl: imageUrl || '',
        videoUrl: videoUrl || '',
        title,
        subtitle,
        ctaText: ctaText || 'Shop Now',
        ctaLink: ctaLink || '/?search=',
        displayOrder: Number(displayOrder) || 0
    });

    res.status(201).json(banner);
});

// @desc    Delete a promotional banner
// @route   DELETE /api/marketing/banners/:id
// @access  Private/Admin
const deleteBanner = asyncHandler(async (req, res) => {
    const banner = await Banner.findById(req.params.id);

    if (banner) {
        await banner.deleteOne();
        res.json({ message: 'Banner removed' });
    } else {
        res.status(404);
        throw new Error('Banner not found');
    }
});

// --- Email Campaign Export ---

// @desc    Export customer email addresses as CSV
// @route   GET /api/marketing/emails/export
// @access  Private/Admin
const exportEmailsCSV = asyncHandler(async (req, res) => {
    // Gather all unique emails from both User model and Orders model
    const users = await User.find({}, 'name email');
    const orders = await Order.find({}).populate('user', 'name email');

    const emailMap = new Map();

    users.forEach(u => {
        if (u.email) {
            emailMap.set(u.email.toLowerCase().trim(), u.name || 'User');
        }
    });

    orders.forEach(o => {
        if (o.user && o.user.email) {
            emailMap.set(o.user.email.toLowerCase().trim(), o.user.name || 'Customer');
        }
    });

    // Write CSV content
    let csvContent = 'Email,Name\n';
    emailMap.forEach((name, email) => {
        // Escape quotes
        const safeName = name.replace(/"/g, '""');
        csvContent += `"${email}","${safeName}"\n`;
    });

    res.header('Content-Type', 'text/csv');
    res.attachment('vocomart_customer_emails.csv');
    return res.send(csvContent);
});

module.exports = {
    getAnnouncement,
    upsertAnnouncement,
    getBanners,
    createBanner,
    deleteBanner,
    exportEmailsCSV
};
