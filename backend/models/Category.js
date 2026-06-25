// File: backend/models/Category.js
const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema({
  name:          { type: String, required: true },
  slug:          { type: String, unique: true },
  icon:          { type: String },
  image:         { type: String },
  description:   { type: String },
  sortOrder:     { type: Number, default: 0 },
  isActive:      { type: Boolean, default: true },
  voice_alias:   { type: String }, // keep for AI voice features
  subcategories: [{ type: String }] // subcategories for mega menu
}, { timestamps: true });

// Auto-generate slug from name before save
CategorySchema.pre('save', function() {
  if (this.isModified('name')) {
    this.slug = this.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  }
});

module.exports = mongoose.model('Category', CategorySchema);