// File: backend/controllers/supplierController.js
const asyncHandler = require('express-async-handler');
const Supplier = require('../models/Supplier');

// @desc    Create a new supplier
// @desc    POST /api/suppliers
// @access  Private/Admin (Business Secret)
const createSupplier = asyncHandler(async (req, res) => {
    const {
        name,
        contact_person,
        phone,
        email,
        address,
        // is_self_manufacturing,
        brand_name
    } = req.body;

    const supplierExists = await Supplier.findOne({ name });
    if (supplierExists) {
        res.status(404);
        throw new Error('Supplier with this name already exists');
    }

    const supplier = await Supplier.create({
        name,
        contact_person,
        phone,
        email,
        address,
        // is_self_manufacturing,
        brand_name
    });

    res.status(201).json(supplier);
});

// @desc Get all Suppliers
// @route GET /api/suppliers
// @access Private/Admin
const getSuppliers = asyncHandler(async (req, res) => {
  const suppliers = await Supplier.find({});
  res.json(suppliers);
});

// @desc Delete a Suplier
// @route DELETE /api/suppliers/:id
// @access Private/Admin 

const deleteSupplier = asyncHandler(async (req, res) => {
  const supplier = await Supplier.findById(req.params.id);
  
  if (supplier) {
    await supplier.deleteOne();
    res.json({ message: 'Supplier removed' });
  } else {
    res.status(404);
    throw new Error('Supplier not found');
  }
});

module.exports = {
    createSupplier,
    getSuppliers,
    deleteSupplier
}