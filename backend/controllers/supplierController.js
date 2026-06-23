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

// @desc    Update a supplier
// @route   PUT /api/suppliers/:id
// @access  Private/Admin
const updateSupplier = asyncHandler(async (req, res) => {
    const { name, contact_person, phone, email, address, brand_name } = req.body;
    const supplier = await Supplier.findById(req.params.id);

    if (supplier) {
        supplier.name = name || supplier.name;
        supplier.contact_person = contact_person !== undefined ? contact_person : supplier.contact_person;
        supplier.phone = phone || supplier.phone;
        supplier.email = email !== undefined ? email : supplier.email;
        supplier.address = address !== undefined ? address : supplier.address;
        supplier.brand_name = brand_name !== undefined ? brand_name : supplier.brand_name;

        const updatedSupplier = await supplier.save();
        res.json(updatedSupplier);
    } else {
        res.status(404);
        throw new Error('Supplier not found');
    }
});

module.exports = {
    createSupplier,
    getSuppliers,
    deleteSupplier,
    updateSupplier
}