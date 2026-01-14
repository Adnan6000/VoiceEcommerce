// File: backend/controllers/categoryController.js

const asyncHandler = require('express-async-handler');
const Category = require('../models/Category');


// @desc Create a Category
// @route POST /api/categories
// @access Private/Admin
const createCategory = asyncHandler(async (req, res) => {
    const { name, voice_alias, image, description } = req.body;

    const categoryExists = await Category.findOne({ name });
    if (categoryExists) {
        res.status(400);
        throw new Error('Category already exists');
    }

    const category = await Category.create({
        name,
        voice_alias,
        image,
        description
    });

    res.status(201).json(category);
});


// @desc Get All Categories
// @route Get /api/categories
// @access Public

const getCategories = asyncHandler(async (req, res) => {
    const categories = await Category.find({});
    res.json(categories);
});

// @desc Delete a Category
// @route DELETE /api/categories/:id
// @access Privvate/Admin
const deleteCategory = asyncHandler(async (req, res) => {
    const category = await Category.findById(req.params.id);

    if (category) {
        await category.deleteOne();
        res.json({ message: 'Category removed' });
    } else {
        res.status(404);
        throw new Error('Category not found');
    }
});

// @desc  Update a Category
// @route PUT /api/categories/:id
// @access Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
    // 1. Find the category by ID
    const category = await Category.findById(req.params.id);

    if (category) {
        // 2. Update fields (if now data exists, use it; otherwise keep old data)
        category.name = req.body.name || category.name;
        category. voice_alias = req.body.voice_alias || category.voice_alias;
        category.image = req.body.image || category.image;
        category.description = req.body.description || category.description;

        // 3. Save to DB
        const updatedCategory = await category.save();
        res.json(updatedCategory);
    } else {
        res.status(404);
        throw new Error('Category not found');
    }
});

module.exports = { createCategory, getCategories, deleteCategory, updateCategory, };