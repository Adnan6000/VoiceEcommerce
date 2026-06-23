const express = require('express');
const router = express.Router();
const {
    createSupplier,
    getSuppliers,
    deleteSupplier,
    updateSupplier
} = require('../controllers/supplierController');
const { protect, admin} = require('../middleware/authMiddleware');

// All routes here require Admin Access
router.route('/')
    .get(protect, admin, getSuppliers) // Get all Suppliers
    .post(protect, admin, createSupplier); // Create a new Supplier

router.route('/:id')
    .put(protect, admin, updateSupplier) // Edit a Supplier
    .delete(protect, admin, deleteSupplier); // Delete a Supplier

module.exports = router;