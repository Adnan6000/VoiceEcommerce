// File: backend/routes/categories.js
const express = require('express');
const router = express.Router();
const Category = require('../models/Category');
const { protect: isAuth, admin: isAdmin } = require('../middleware/authMiddleware');
const asyncHandler = require('express-async-handler');

// GET /api/categories (Public)
router.get('/', asyncHandler(async (req, res) => {
  const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1 });
  res.json(categories);
}));

// Admin CRUD & Actions
router.post('/', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  res.status(201).json(category);
}));

// PUT /api/categories/reorder (Admin)
router.put('/reorder', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const { order } = req.body; // Array of { id, sortOrder }
  if (!order || !Array.isArray(order)) {
    res.status(400);
    throw new Error('Invalid order array');
  }

  await Promise.all(order.map(o => 
    Category.findByIdAndUpdate(o.id, { sortOrder: o.sortOrder })
  ));

  res.json({ message: 'Reordered' });
}));

// PUT /api/categories/:id (Admin)
router.put('/:id', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const category = await Category.findById(req.params.id);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  if (req.body.name !== undefined) category.name = req.body.name;
  if (req.body.voice_alias !== undefined) category.voice_alias = req.body.voice_alias;
  if (req.body.image !== undefined) category.image = req.body.image;
  if (req.body.description !== undefined) category.description = req.body.description;
  if (req.body.sortOrder !== undefined) category.sortOrder = req.body.sortOrder;
  if (req.body.isActive !== undefined) category.isActive = req.body.isActive;
  if (req.body.subcategories !== undefined) category.subcategories = req.body.subcategories;

  const updatedCategory = await category.save();
  res.json(updatedCategory);
}));

// DELETE /api/categories/:id (Admin)
router.delete('/:id', isAuth, isAdmin, asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, { isActive: false });
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }
  res.json({ message: 'Deactivated' });
}));

module.exports = router;
