import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Package, Save, ArrowLeft, Plus, X, Upload,
  Loader2, Image as ImageIcon, Sparkles, AlertCircle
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
    image: '',
    images: [],
    variants: [],
    supplier: '',
    featured: false,
    isSale: false,
    originalPrice: '',
    salePrice: '',
    metaTitle: '',
    metaDescription: '',
    slug: '',
    specifications: []
  });

  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [specKey, setSpecKey] = useState('');
  const [specValue, setSpecValue] = useState('');
  
  // Temporary Variant Row inputs
  const [varColor, setVarColor] = useState('');
  const [varSize, setVarSize] = useState('');
  const [varAddPrice, setVarAddPrice] = useState('0');
  const [varStock, setVarStock] = useState('0');

  const getConfig = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    return {
      headers: { Authorization: `Bearer ${userInfo?.token}` }
    };
  };

  useEffect(() => {
    const loadFormData = async () => {
      try {
        setLoading(true);
        // Fetch Categories & Suppliers
        const [catRes, supRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/categories`),
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/suppliers`, getConfig())
        ]);
        setCategories(catRes.data);
        setSuppliers(supRes.data);

        if (isEditing) {
          const { data } = await axios.get(
            `${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`,
            getConfig()
          );
          setFormData({
            ...data,
            category: data.category?._id || data.category || '',
            supplier: data.supplier?._id || data.supplier || '',
            images: data.images || (data.image ? [data.image] : []),
            variants: data.variants || [],
            specifications: data.specifications || []
          });
        }
      } catch (error) {
        console.error("Error loading product form data:", error);
      } finally {
        setLoading(false);
      }
    };
    loadFormData();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === 'checkbox' ? checked : value;
    
    setFormData(prev => {
      const updated = { ...prev, [name]: val };
      // Auto-generate slug from name if slug is empty/not edited
      if (name === 'name' && !prev.slug) {
        updated.slug = value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
      }
      return updated;
    });
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => {
          const newImages = [...(prev.images || []), reader.result];
          return {
            ...prev,
            images: newImages,
            // If main image is empty, set it to the first uploaded image
            image: prev.image ? prev.image : reader.result
          };
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    setFormData(prev => {
      const newImages = prev.images.filter((_, idx) => idx !== index);
      return {
        ...prev,
        images: newImages,
        image: prev.image === prev.images[index] ? (newImages[0] || '') : prev.image
      };
    });
  };

  const setMainImage = (url) => {
    setFormData(prev => ({ ...prev, image: url }));
  };

  const addVariant = () => {
    if (!varColor && !varSize) {
      alert('Specify at least a Color or a Size for the variant.');
      return;
    }
    const newVar = {
      color: varColor.trim(),
      size: varSize.trim().toUpperCase(),
      additionalPrice: Number(varAddPrice) || 0,
      stock: Number(varStock) || 0
    };
    setFormData(prev => ({
      ...prev,
      variants: [...(prev.variants || []), newVar]
    }));
    setVarColor('');
    setVarSize('');
    setVarAddPrice('0');
    setVarStock('0');
  };

  const removeVariant = (index) => {
    setFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, idx) => idx !== index)
    }));
  };

  const addSpecification = () => {
    if (specKey && specValue) {
      setFormData(prev => ({
        ...prev,
        specifications: [...(prev.specifications || []), { key: specKey.trim(), value: specValue.trim() }]
      }));
      setSpecKey('');
      setSpecValue('');
    }
  };

  const removeSpecification = (index) => {
    setFormData(prev => ({
      ...prev,
      specifications: prev.specifications.filter((_, idx) => idx !== index)
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isEditing) {
        await axios.put(
          `${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`,
          formData,
          getConfig()
        );
      } else {
        await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/products`,
          formData,
          getConfig()
        );
      }
      navigate('/admin/products');
    } catch (error) {
      alert(error.response?.data?.message || 'Failed to save product');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 border-b border-[#F3C5D0] pb-6"
      >
        <button
          onClick={() => navigate('/admin/products')}
          className="p-2 rounded-xl hover:bg-[#FFF5F7] text-[#7B5C6E]/60 hover:text-[#E91E8C] transition-all cursor-pointer border border-[#F3C5D0]"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
            <Package size={28} className="text-[#E91E8C]" />
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-[#7B5C6E] mt-1 font-medium">
            {isEditing ? 'Update your product listing information' : 'Register a new product in the store inventory'}
          </p>
        </div>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Images Card */}
        <div className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider block">
            Product Media Gallery
          </label>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {formData.images?.map((img, index) => (
              <div 
                key={index} 
                className={`relative aspect-square rounded-xl overflow-hidden border group ${formData.image === img ? 'border-[#E91E8C] ring-2 ring-[#E91E8C]/20' : 'border-[#F3C5D0]'}`}
              >
                <img src={img} alt="Product preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(index)}
                  className="absolute top-1.5 right-1.5 bg-red-500 hover:bg-red-600 text-white p-1 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                >
                  <X size={12} />
                </button>
                {formData.image !== img && (
                  <button
                    type="button"
                    onClick={() => setMainImage(img)}
                    className="absolute bottom-1.5 left-1/2 -translate-x-1/2 bg-white/90 text-[#E91E8C] text-[9px] font-bold px-2 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    Set Cover
                  </button>
                )}
                {formData.image === img && (
                  <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 bg-[#E91E8C] text-white text-[9px] font-bold px-2 py-0.5 rounded shadow">
                    Cover
                  </span>
                )}
              </div>
            ))}
            
            <label className="border border-dashed border-[#F3C5D0] rounded-xl flex flex-col items-center justify-center aspect-square hover:bg-[#FFF5F7]/30 transition-all cursor-pointer">
              <Upload size={22} className="text-[#E91E8C] mb-1" />
              <span className="text-[10px] font-bold text-[#7B5C6E] uppercase">Upload Images</span>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Basic Information */}
        <div className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <h2 className="text-lg font-bold text-[#2D2D2D] border-b border-[#F3C5D0]/40 pb-2 flex items-center gap-2">
            <Package size={18} className="text-[#E91E8C]" /> Product Specifications & Stock
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Product Title *</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="input-dark text-sm"
                placeholder="e.g. Silk Dupatta Shalwar"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Category *</label>
              <select
                name="category"
                required
                value={formData.category}
                onChange={handleChange}
                className="input-dark text-sm cursor-pointer"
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

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Base Price (Rs.) *</label>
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
              <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Total Stock Qty *</label>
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
            <div>
              <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Supplier / Brand Partner</label>
              <select
                name="supplier"
                value={formData.supplier}
                onChange={handleChange}
                className="input-dark text-sm cursor-pointer"
              >
                <option value="">Select Supplier</option>
                {suppliers.map((sup) => (
                  <option key={sup._id} value={sup._id}>
                    {sup.brand_name ? `${sup.brand_name} (${sup.name})` : sup.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Description *</label>
            <textarea
              name="description"
              required
              value={formData.description}
              onChange={handleChange}
              className="input-dark text-sm"
              rows="4"
              placeholder="Provide a detailed sales and feature summary..."
            />
          </div>
        </div>

        {/* Variants Mapping */}
        <div className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <h2 className="text-lg font-bold text-[#2D2D2D] border-b border-[#F3C5D0]/40 pb-2 flex items-center gap-2">
            <Sparkles size={18} className="text-[#E91E8C]" /> Product Variants
          </h2>
          <p className="text-[11px] text-[#7B5C6E] leading-relaxed">
            Create size and color combinations with individual stock levels and price adjustments (e.g. Extra Rs. 200 for XL).
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 items-end">
            <div>
              <label className="text-[10px] font-bold text-[#7B5C6E] uppercase block mb-1">Color</label>
              <input
                type="text"
                value={varColor}
                onChange={(e) => setVarColor(e.target.value)}
                placeholder="e.g. Pink, Blue"
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#7B5C6E] uppercase block mb-1">Size</label>
              <input
                type="text"
                value={varSize}
                onChange={(e) => setVarSize(e.target.value)}
                placeholder="e.g. S, M, L, XL"
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#7B5C6E] uppercase block mb-1">Price Adjust (Rs.)</label>
              <input
                type="number"
                value={varAddPrice}
                onChange={(e) => setVarAddPrice(e.target.value)}
                placeholder="0"
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#7B5C6E] uppercase block mb-1">Stock</label>
              <input
                type="number"
                value={varStock}
                onChange={(e) => setVarStock(e.target.value)}
                placeholder="0"
                className="input-dark text-xs"
              />
            </div>
            <button
              type="button"
              onClick={addVariant}
              className="btn-secondary h-[46px] w-full text-xs font-bold flex items-center justify-center gap-1 cursor-pointer border border-[#F3C5D0]"
            >
              <Plus size={14} /> Add Variant
            </button>
          </div>

          {/* Variants Table List */}
          {formData.variants?.length > 0 && (
            <div className="overflow-x-auto border border-[#F3C5D0] rounded-xl mt-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#FFF5F7] text-[#7B5C6E] border-b border-[#F3C5D0]">
                    <th className="p-3">Color</th>
                    <th className="p-3">Size</th>
                    <th className="p-3">Additional Price</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3C5D0]/30 text-[#2D2D2D]">
                  {formData.variants.map((v, index) => (
                    <tr key={index} className="hover:bg-[#FFF5F7]/30">
                      <td className="p-3 capitalize font-semibold">{v.color || 'N/A'}</td>
                      <td className="p-3 font-mono font-bold text-[#E91E8C]">{v.size || 'N/A'}</td>
                      <td className="p-3 font-semibold">Rs. {v.additionalPrice || 0}</td>
                      <td className="p-3 font-semibold">{v.stock || 0} units</td>
                      <td className="p-3 text-right">
                        <button
                          type="button"
                          onClick={() => removeVariant(index)}
                          className="text-red-500 hover:text-red-700 p-1 cursor-pointer"
                        >
                          <X size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Marketing Campaigns & SEO Meta Inputs */}
        <div className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <h2 className="text-lg font-bold text-[#2D2D2D] border-b border-[#F3C5D0]/40 pb-2 flex items-center gap-2">
            <Sparkles size={18} className="text-[#E91E8C]" /> Promotions & SEO Settings
          </h2>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pb-2 border-b border-[#F3C5D0]/20">
            {/* Toggles */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="featured"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleChange}
                  className="w-4 h-4 accent-[#E91E8C] cursor-pointer"
                />
                <label htmlFor="featured" className="text-sm font-bold text-[#2D2D2D]">Mark as Featured product on Home</label>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isSale"
                  name="isSale"
                  checked={formData.isSale}
                  onChange={handleChange}
                  className="w-4 h-4 accent-[#E91E8C] cursor-pointer"
                />
                <label htmlFor="isSale" className="text-sm font-bold text-[#2D2D2D]">Apply discount sale price</label>
              </div>
            </div>

            {/* Sale Pricing */}
            {formData.isSale && (
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-[10px] font-bold text-[#7B5C6E] uppercase block mb-1">Original Price (Rs.)</label>
                  <input
                    type="number"
                    name="originalPrice"
                    value={formData.originalPrice}
                    onChange={handleChange}
                    placeholder="e.g. 2500"
                    className="input-dark text-xs"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-[#7B5C6E] uppercase block mb-1">Discount Price (Rs.)</label>
                  <input
                    type="number"
                    name="salePrice"
                    value={formData.salePrice}
                    onChange={handleChange}
                    placeholder="e.g. 1999"
                    className="input-dark text-xs"
                  />
                </div>
              </div>
            )}
          </div>

          {/* SEO Inputs */}
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">SEO URL Slug</label>
                <input
                  type="text"
                  name="slug"
                  value={formData.slug}
                  onChange={handleChange}
                  className="input-dark text-sm font-mono"
                  placeholder="e.g. silk-dupatta-shalwar"
                />
              </div>
              <div>
                <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">SEO Meta Title</label>
                <input
                  type="text"
                  name="metaTitle"
                  value={formData.metaTitle}
                  onChange={handleChange}
                  className="input-dark text-sm"
                  placeholder="e.g. Premium Silk Dupatta - Buy Online Vocomart"
                />
              </div>
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">SEO Meta Description</label>
              <textarea
                name="metaDescription"
                value={formData.metaDescription}
                onChange={handleChange}
                className="input-dark text-sm"
                rows="2"
                placeholder="Enter search-friendly description (150-160 chars recommended)"
              />
            </div>
          </div>
        </div>

        {/* Specifications */}
        <div className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider block">
            Product Specifications
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={specKey}
              onChange={(e) => setSpecKey(e.target.value)}
              className="input-dark text-sm flex-1"
              placeholder="Key (e.g., Fabric)"
            />
            <input
              type="text"
              value={specValue}
              onChange={(e) => setSpecValue(e.target.value)}
              className="input-dark text-sm flex-1"
              placeholder="Value (e.g., 100% Pure Silk)"
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addSpecification())}
            />
            <button
              type="button"
              onClick={addSpecification}
              className="btn-secondary px-4 py-2 text-sm cursor-pointer border border-[#F3C5D0]"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="space-y-2">
            {formData.specifications?.map((spec, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-[#FFF5F7] border border-[#F3C5D0]/60 rounded-lg p-2.5 text-xs text-[#2D2D2D]"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#7B5C6E]">{spec.key}:</span>
                  <span className="font-semibold">{spec.value}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeSpecification(index)}
                  className="text-[#7B5C6E]/60 hover:text-red-500 cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="btn-primary px-8 py-3 text-sm font-bold flex items-center gap-2 cursor-pointer"
          >
            {loading ? <Loader2 size={18} className="animate-spin text-white" /> : <Save size={18} />}
            {isEditing ? 'Update Product Listing' : 'Create Product Listing'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/admin/products')}
            className="btn-ghost px-8 py-3 text-sm cursor-pointer"
          >
            Cancel
          </button>
        </div>

      </form>
    </div>
  );
};

export default ProductForm;