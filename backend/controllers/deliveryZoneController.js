const asyncHandler = require('express-async-handler');
const DeliveryZone = require('../models/DeliveryZone');

// @desc    Create a new delivery zone
// @route   POST /api/delivery/zones
// @access  Private/Admin
const createZone = asyncHandler(async (req, res) => {
    const { zoneName, cities, baseRate, perKgRate, estimatedDays } = req.body;

    if (!zoneName || !cities || cities.length === 0) {
        res.status(400);
        throw new Error('Please provide zone name and at least one city');
    }

    const cityList = Array.isArray(cities) 
        ? cities.map(c => c.trim().toLowerCase()) 
        : cities.split(',').map(c => c.trim().toLowerCase());

    const zone = await DeliveryZone.create({
        zoneName,
        cities: cityList,
        baseRate: Number(baseRate) || 0,
        perKgRate: Number(perKgRate) || 0,
        estimatedDays: Number(estimatedDays) || 3
    });

    res.status(201).json(zone);
});

// @desc    Get all delivery zones
// @route   GET /api/delivery/zones
// @access  Public
const getZones = asyncHandler(async (req, res) => {
    const zones = await DeliveryZone.find({});
    res.json(zones);
});

// @desc    Update a delivery zone
// @route   PUT /api/delivery/zones/:id
// @access  Private/Admin
const updateZone = asyncHandler(async (req, res) => {
    const { zoneName, cities, baseRate, perKgRate, estimatedDays } = req.body;
    const zone = await DeliveryZone.findById(req.params.id);

    if (zone) {
        zone.zoneName = zoneName || zone.zoneName;
        if (cities) {
            zone.cities = Array.isArray(cities)
                ? cities.map(c => c.trim().toLowerCase())
                : cities.split(',').map(c => c.trim().toLowerCase());
        }
        zone.baseRate = baseRate !== undefined ? Number(baseRate) : zone.baseRate;
        zone.perKgRate = perKgRate !== undefined ? Number(perKgRate) : zone.perKgRate;
        zone.estimatedDays = estimatedDays !== undefined ? Number(estimatedDays) : zone.estimatedDays;

        const updatedZone = await zone.save();
        res.json(updatedZone);
    } else {
        res.status(404);
        throw new Error('Delivery zone not found');
    }
});

// @desc    Delete a delivery zone
// @route   DELETE /api/delivery/zones/:id
// @access  Private/Admin
const deleteZone = asyncHandler(async (req, res) => {
    const zone = await DeliveryZone.findById(req.params.id);

    if (zone) {
        await zone.deleteOne();
        res.json({ message: 'Delivery zone removed' });
    } else {
        res.status(404);
        throw new Error('Delivery zone not found');
    }
});

module.exports = {
    createZone,
    getZones,
    updateZone,
    deleteZone
};
