const express = require('express');
const router = express.Router();
const {
    getAnnouncement,
    upsertAnnouncement,
    getBanners,
    createBanner,
    deleteBanner,
    exportEmailsCSV
} = require('../controllers/marketingController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/announcements')
    .get(getAnnouncement)
    .put(protect, admin, upsertAnnouncement);

router.route('/banners')
    .get(getBanners)
    .post(protect, admin, createBanner);

router.route('/banners/:id')
    .delete(protect, admin, deleteBanner);

router.route('/emails/export')
    .get(protect, admin, exportEmailsCSV);

module.exports = router;
