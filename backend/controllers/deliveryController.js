const DeliveryRate = require('../models/DeliveryRate');

// @desc    Create a new delivery rate
// @route   POST /api/delivery
// @access  Private/Admin
const createDeliveryRate = async (req, res) => {
    try {
        const { region, baseCharge, freeShippingThreshold } = req.body;

        const rateExists = await DeliveryRate.findOne({ region });
        if (rateExists) {
            return res.status(400).json({ message: 'Delivery rate for this region already exists' });
        }

        const rate = await DeliveryRate.create({
            region,
            baseCharge,
            freeShippingThreshold
        });

        res.status(201).json(rate);
    } catch (error) {
        res.status(500).json({ message: 'Error creating delivery rate', error: error.message });
    }
};

// @desc    Get all delivery rates
// @route   GET /api/delivery
// @access  Public
const getDeliveryRates = async (req, res) => {
    try {
        const rates = await DeliveryRate.find({});
        res.json(rates);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching delivery rates', error: error.message });
    }
};

module.exports = { createDeliveryRate, getDeliveryRates };
