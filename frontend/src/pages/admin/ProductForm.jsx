import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Package, Save, ArrowLeft, Plus, X, Upload,
  Loader2, Image as ImageIcon
} from 'lucide-react';

const ProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    countInStock: '',
    brand: '',
    colors: [],
    sizes: [],
    image: '',
    specifications: []
  });

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState('');
  const [colorInput, setColorInput] = useState('');
  const [sizeInput, setSizeInput] = useState('');
  const [specKey, setSpecKey] = useState('');
  const [specValue, setSpecValue] = useState('');

  const addSpecification = () => {
    if (specKey && specValue) {
      setFormData({
        ...formData,
        specifications: [...(formData.specifications || []), { key: specKey, value: specValue }]
      });
      setSpecKey('');
      setSpecValue('');
    }
  };

  const removeSpecification = (index) => {
    setFormData({
      ...formData,
      specifications: (formData.specifications || []).filter((_, idx) => idx !== index)
    });
  };

  useEffect(() => {
    fetchCategories();
    if (isEditing) {
      fetchProduct();
    }
  }, [id]);

  const fetchCategories = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/categories`);
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchProduct = async () => {
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`, config);
      setFormData({
        ...data,
        category: data.category?._id || data.category || ''
      });
      setImagePreview(data.image);
    } catch (error) {
      console.error("Error fetching product:", error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setFormData({ ...formData, image: reader.result });
      };
      reader.readAsDataURL(file);
    }
  };

  const addColor = () => {
    if (colorInput && !formData.colors.includes(colorInput)) {
      setFormData({ ...formData, colors: [...formData.colors, colorInput] });
      setColorInput('');
    }
  };

  const removeColor = (color) => {
    setFormData({ ...formData, colors: formData.colors.filter(c => c !== color) });
  };

  const addSize = () => {
    if (sizeInput && !formData.sizes.includes(sizeInput)) {
      setFormData({ ...formData, sizes: [...formData.sizes, sizeInput] });
      setSizeInput('');
    }
  };

  const removeSize = (size) => {
    setFormData({ ...formData, sizes: formData.sizes.filter(s => s !== size) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

      if (isEditing) {
        await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`, formData, config);
      } else {
        await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/products`, formData, config);
      }

      navigate('/admin/products');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4"
      >
        <button
          onClick={() => navigate('/admin/products')}
          className="p-2 rounded-xl hover:bg-white/5 text-white/40 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-3">
            <Package size={24} className="text-amber-400" />
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-white/30 text-sm mt-1">
            {isEditing ? 'Update product details' : 'Create a new product listing'}
          </p>
        </div>
      </motion.div>

      {/* Form */}
      <motion.form
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        onSubmit={handleSubmit}
        className="glass-card p-6 space-y-6"
      >
        {/* Image Upload */}
        <div>
          <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-3 block">
            Product Image
          </label>
          <div className="flex items-center gap-4">
            <div className="w-32 h-32 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center overflow-hidden">
              {imagePreview ? (
                <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <ImageIcon size={32} className="text-white/20" />
              )}
            </div>
            <label className="btn-ghost px-4 py-2 text-sm cursor-pointer flex items-center gap-2">
              <Upload size={16} />
              Upload Image
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Basic Info */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">
              Product Name *
            </label>
            <input
              type="text"
              name="name"
              required
              value={formData.name}
              onChange={handleChange}
              className="input-dark text-sm"
              placeholder="Enter product name"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">
              Category *
            </label>
            <select
              name="category"
              required
              value={formData.category}
              onChange={handleChange}
              className="input-dark text-sm"
            >
              <option value="">Select category</option>
              {categories.map((cat) => (
                <option key={cat._id} value={cat._id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">
              Price (Rs.) *
            </label>
            <input
              type="number"
              name="price"
              required
              value={formData.price}
              onChange={handleChange}
              className="input-dark text-sm"
              placeholder="0"
              min="0"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">
              Stock Quantity *
            </label>
            <input
              type="number"
              name="countInStock"
              required
              value={formData.countInStock}
              onChange={handleChange}
              className="input-dark text-sm"
              placeholder="0"
              min="0"
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">
            Description *
          </label>
          <textarea
            name="description"
            required
            value={formData.description}
            onChange={handleChange}
            className="input-dark text-sm"
            rows="4"
            placeholder="Enter product description"
          />
        </div>

        {/* Colors */}
        <div>
          <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">
            Available Colors
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addColor())}
              className="input-dark text-sm flex-1"
              placeholder="Add color (e.g., Red)"
            />
            <button
              type="button"
              onClick={addColor}
              className="btn-ghost px-4 py-2 text-sm"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.colors.map(color => (
              <span
                key={color}
                className="inline-flex items-center gap-1.5 bg-white/5 text-white/60 px-3 py-1 rounded-lg text-xs border border-white/10"
              >
                {color}
                <button type="button" onClick={() => removeColor(color)} className="text-white/20 hover:text-red-400">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Sizes */}
        <div>
          <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">
            Available Sizes
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={sizeInput}
              onChange={(e) => setSizeInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSize())}
              className="input-dark text-sm flex-1"
              placeholder="Add size (e.g., M, L, XL)"
            />
            <button
              type="button"
              onClick={addSize}
              className="btn-ghost px-4 py-2 text-sm"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.sizes.map(size => (
              <span
                key={size}
                className="inline-flex items-center gap-1.5 bg-white/5 text-white/60 px-3 py-1 rounded-lg text-xs border border-white/10"
              >
                {size}
                <button type="button" onClick={() => removeSize(size)} className="text-white/20 hover:text-red-400">
                  <X size={12} />
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Specifications */}
        <div>
          <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">
            Product Specifications
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={specKey}
              onChange={(e) => setSpecKey(e.target.value)}
              className="input-dark text-sm flex-1"
              placeholder="Key (e.g., Material)"
            />
            <input
              type="text"
              value={specValue}
              onChange={(e) => setSpecValue(e.target.value)}
              className="input-dark text-sm flex-1"
              placeholder="Value (e.g., Leather)"
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecification())}
            />
            <button
              type="button"
              onClick={addSpecification}
              className="btn-ghost px-4 py-2 text-sm"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="space-y-2">
            {(formData.specifications || []).map((spec, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-white/5 border border-white/10 rounded-lg p-2.5 text-xs text-white"
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white/40">{spec.key}:</span>
                  <span className="text-white/80">{spec.value}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeSpecification(index)}
                  className="text-white/20 hover:text-red-400"
                >
                  <X size={12} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="flex gap-3 pt-4 border-t border-white/10">
          <motion.button
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={loading}
            className="btn-primary px-8 py-3 text-sm font-bold flex items-center gap-2"
          >
            {loading ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <Save size={18} />
            )}
            {isEditing ? 'Update Product' : 'Create Product'}
          </motion.button>
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="btn-ghost px-8 py-3 text-sm"
          >
            Cancel
          </button>
        </div>
      </motion.form>
    </div>
  );
};

export default ProductForm;