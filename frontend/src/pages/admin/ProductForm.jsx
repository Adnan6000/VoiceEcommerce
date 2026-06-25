import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  Package, Save, ArrowLeft, Plus, X, Upload,
  Loader2, Image as ImageIcon, Sparkles, AlertCircle
} from 'lucide-react';

import styled from 'styled-components';

const BRAND = {
  primary:   '#F85606',  // orange
  muted:     '#6B7280',
  border:    '#E5E7EB'
};

const TagChipGroup = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 8px;
  margin-bottom: 12px;
`;

const TagChip = styled.button.attrs({ type: 'button' })`
  border: 1px solid ${props => (props.$active ? BRAND.primary : BRAND.border)};
  border-radius: 99px;
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 600;
  background: ${props => (props.$active ? BRAND.primary : '#fff')};
  color: ${props => (props.$active ? '#fff' : BRAND.muted)};
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: ${BRAND.primary};
    color: ${props => (props.$active ? '#fff' : BRAND.primary)};
  }
`;

const ProductForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    name: '',
    price: '',
    description: '',
    category: '',
    subcategory: '',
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
    specifications: [],
    comparePrice: '',
    tags: [],
    saleExpiry: '',
    lowStockThreshold: 10,
    isActive: true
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
  const [varSku, setVarSku] = useState('');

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
            subcategory: data.subcategory || '',
            supplier: data.supplier?._id || data.supplier || '',
            images: data.images || (data.image ? [data.image] : []),
            variants: data.variants || [],
            specifications: data.specifications || [],
            comparePrice: data.comparePrice || '',
            tags: data.tags || [],
            saleExpiry: data.saleExpiry ? new Date(data.saleExpiry).toISOString().substring(0, 16) : '',
            lowStockThreshold: data.lowStockThreshold !== undefined ? data.lowStockThreshold : 10,
            isActive: data.isActive !== undefined ? data.isActive : true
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
      stock: Number(varStock) || 0,
      sku: varSku.trim()
    };
    setFormData(prev => ({
      ...prev,
      variants: [...(prev.variants || []), newVar]
    }));
    setVarColor('');
    setVarSize('');
    setVarAddPrice('0');
    setVarStock('0');
    setVarSku('');
  };

  const toggleTag = (tag) => {
    setFormData(prev => {
      const tags = prev.tags || [];
      const newTags = tags.includes(tag) ? tags.filter(t => t !== tag) : [...tags, tag];
      return {
        ...prev,
        tags: newTags,
        featured: newTags.includes('featured'),
        isSale: newTags.includes('flash-sale')
      };
    });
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

  const insertTag = (tagOpen, tagClose) => {
    const textarea = document.getElementById('product-description-textarea');
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const text = textarea.value;
    const selected = text.substring(start, end);
    const replacement = tagOpen + selected + tagClose;

    const newDescription = text.substring(0, start) + replacement + text.substring(end);
    setFormData(prev => ({ ...prev, description: newDescription }));

    // Refocus and reset selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + tagOpen.length, start + tagOpen.length + selected.length);
    }, 10);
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

  const selectedCategoryObj = categories.find(c => c._id === formData.category);
  const subcategoriesList = selectedCategoryObj?.subcategories || [];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 border-b border-[#E2E8F0] pb-6"
      >
        <button
          onClick={() => navigate('/admin/products')}
          className="p-2 rounded-xl hover:bg-[#F8FAFC] text-[#475569]/60 hover:text-[#0F5132] transition-all cursor-pointer border border-[#E2E8F0]"
        >
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
            <Package size={28} className="text-[#0F5132]" />
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h1>
          <p className="text-[#475569] mt-1 font-medium">
            {isEditing ? 'Update your product listing information' : 'Register a new product in the store inventory'}
          </p>
        </div>
      </motion.div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Images Card */}
        <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block">
            Product Media Gallery
          </label>
          
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-4">
            {formData.images?.map((img, index) => (
              <div 
                key={index} 
                className={`relative aspect-square rounded-xl overflow-hidden border group ${formData.image === img ? 'border-[#0F5132] ring-2 ring-[#0F5132]/20' : 'border-[#E2E8F0]'}`}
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
                    className="absolute bottom-1.5 left-1/2 -translate-x-1/2 bg-white/90 text-[#0F5132] text-[9px] font-bold px-2 py-0.5 rounded shadow opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    Set Cover
                  </button>
                )}
                {formData.image === img && (
                  <span className="absolute bottom-1.5 left-1/2 -translate-x-1/2 bg-[#0F5132] text-white text-[9px] font-bold px-2 py-0.5 rounded shadow">
                    Cover
                  </span>
                )}
              </div>
            ))}
            
            <label className="border border-dashed border-[#E2E8F0] rounded-xl flex flex-col items-center justify-center aspect-square hover:bg-[#F8FAFC]/30 transition-all cursor-pointer">
              <Upload size={22} className="text-[#0F5132] mb-1" />
              <span className="text-[10px] font-bold text-[#475569] uppercase">Upload Images</span>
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
        <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <h2 className="text-lg font-bold text-[#2D2D2D] border-b border-[#E2E8F0]/40 pb-2 flex items-center gap-2">
            <Package size={18} className="text-[#0F5132]" /> Product Specifications & Stock
          </h2>
          
          <div className={`grid grid-cols-1 ${subcategoriesList.length > 0 ? 'sm:grid-cols-3' : 'sm:grid-cols-2'} gap-4`}>
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Product Title *</label>
              <input
                type="text"
                name="name"
                required
                value={formData.name}
                onChange={handleChange}
                className="input-dark text-sm"
                placeholder="e.g. Silk Dupatta Shalwar"
                data-voice-field="productName"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Category *</label>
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
            {subcategoriesList.length > 0 && (
              <div>
                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Subcategory</label>
                <select
                  name="subcategory"
                  value={formData.subcategory || ''}
                  onChange={handleChange}
                  className="input-dark text-sm cursor-pointer"
                >
                  <option value="">Select subcategory</option>
                  {subcategoriesList.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Base Price (Rs.) *</label>
              <input
                type="number"
                name="price"
                required
                value={formData.price}
                onChange={handleChange}
                className="input-dark text-sm"
                placeholder="0"
                min="0"
                data-voice-field="price"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Original Price (Rs.) — Struck through</label>
              <input
                type="number"
                name="comparePrice"
                value={formData.comparePrice}
                onChange={handleChange}
                className="input-dark text-sm"
                placeholder="e.g., 2500"
                min="0"
                data-voice-field="comparePrice"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Total Stock Qty *</label>
              <input
                type="number"
                name="countInStock"
                required
                value={formData.countInStock}
                onChange={handleChange}
                className="input-dark text-sm"
                placeholder="0"
                min="0"
                data-voice-field="stock"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Low Stock Threshold</label>
              <input
                type="number"
                name="lowStockThreshold"
                value={formData.lowStockThreshold}
                onChange={handleChange}
                className="input-dark text-sm"
                placeholder="10"
                min="0"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Brand Name</label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                className="input-dark text-sm"
                placeholder="e.g. VocoMart"
                data-voice-field="brand"
              />
            </div>
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Supplier / Brand Partner</label>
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
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-2">
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block font-body">Description *</label>
              
              {/* Formatting Toolbar */}
              <div className="flex flex-wrap gap-1 items-center bg-slate-50 border border-slate-200 p-1 rounded-lg">
                <button
                  type="button"
                  onClick={() => insertTag('<b>', '</b>')}
                  className="px-2 py-1 text-[10px] font-extrabold text-slate-650 hover:bg-[#0F5132]/10 hover:text-[#0F5132] rounded bg-white border border-slate-200 cursor-pointer"
                  title="Bold"
                >
                  B
                </button>
                <button
                  type="button"
                  onClick={() => insertTag('<i>', '</i>')}
                  className="px-2 py-1 text-[10px] font-extrabold italic text-slate-650 hover:bg-[#0F5132]/10 hover:text-[#0F5132] rounded bg-white border border-slate-200 cursor-pointer"
                  title="Italic"
                >
                  I
                </button>
                <button
                  type="button"
                  onClick={() => insertTag('<u>', '</u>')}
                  className="px-2 py-1 text-[10px] font-extrabold underline text-slate-650 hover:bg-[#0F5132]/10 hover:text-[#0F5132] rounded bg-white border border-slate-200 cursor-pointer"
                  title="Underline"
                >
                  U
                </button>
                <button
                  type="button"
                  onClick={() => insertTag('<h3>', '</h3>')}
                  className="px-2 py-1 text-[10px] font-extrabold text-slate-650 hover:bg-[#0F5132]/10 hover:text-[#0F5132] rounded bg-white border border-slate-200 cursor-pointer"
                  title="H3 Heading"
                >
                  H3
                </button>
                <button
                  type="button"
                  onClick={() => insertTag('<ul><li>', '</li></ul>')}
                  className="px-2 py-1 text-[10px] font-extrabold text-slate-650 hover:bg-[#0F5132]/10 hover:text-[#0F5132] rounded bg-white border border-slate-200 cursor-pointer"
                  title="List Item"
                >
                  • List
                </button>
                <button
                  type="button"
                  onClick={() => insertTag('<br />', '')}
                  className="px-2 py-1 text-[10px] font-extrabold text-slate-650 hover:bg-[#0F5132]/10 hover:text-[#0F5132] rounded bg-white border border-slate-200 cursor-pointer"
                  title="Line Break"
                >
                  ↵ Break
                </button>

                <span className="text-slate-200 mx-1">|</span>

                {/* Font Family selector */}
                <select
                  onChange={(e) => {
                    if (e.target.value) {
                      insertTag(`<span style="font-family: ${e.target.value}">`, '</span>');
                      e.target.value = ''; // Reset selector
                    }
                  }}
                  className="bg-white border border-slate-200 px-2 py-1 rounded text-[10px] font-extrabold text-[#475569] focus:outline-none cursor-pointer"
                >
                  <option value="">Font Family</option>
                  <option value="'Inter', sans-serif">Default Sans</option>
                  <option value="'Space Grotesk', sans-serif">Modern Display</option>
                  <option value="'Georgia', serif">Elegant Serif</option>
                  <option value="'Courier New', monospace">Developer Mono</option>
                  <option value="'Outfit', sans-serif">Outfit Round</option>
                </select>
              </div>
            </div>

            <textarea
              id="product-description-textarea"
              name="description"
              required
              value={formData.description}
              onChange={handleChange}
              className="input-dark text-sm"
              rows="5"
              placeholder="Provide a detailed sales and feature summary. Select text and click options above to apply custom styling and fonts..."
              data-voice-field="description"
            />

            {/* Live styled preview */}
            {formData.description && (
              <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-xl text-left">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block mb-2 font-body">Formatted Description Live Preview</span>
                <div 
                  className="text-xs text-slate-700 font-medium rich-description space-y-1.5"
                  dangerouslySetInnerHTML={{ __html: formData.description }}
                />
              </div>
            )}
          </div>
        </div>

        {/* Variants Mapping */}
        <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <h2 className="text-lg font-bold text-[#2D2D2D] border-b border-[#E2E8F0]/40 pb-2 flex items-center gap-2">
            <Sparkles size={18} className="text-[#0F5132]" /> Product Variants
          </h2>
          <p className="text-[11px] text-[#475569] leading-relaxed">
            Create size and color combinations with individual stock levels and price adjustments (e.g. Extra Rs. 200 for XL).
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3 items-end">
            <div>
              <label className="text-[10px] font-bold text-[#475569] uppercase block mb-1">Color</label>
              <input
                type="text"
                value={varColor}
                onChange={(e) => setVarColor(e.target.value)}
                placeholder="e.g. Pink, Blue"
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#475569] uppercase block mb-1">Size</label>
              <input
                type="text"
                value={varSize}
                onChange={(e) => setVarSize(e.target.value)}
                placeholder="e.g. S, M, L, XL"
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#475569] uppercase block mb-1">Price Adjust (Rs.)</label>
              <input
                type="number"
                value={varAddPrice}
                onChange={(e) => setVarAddPrice(e.target.value)}
                placeholder="0"
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#475569] uppercase block mb-1">Stock</label>
              <input
                type="number"
                value={varStock}
                onChange={(e) => setVarStock(e.target.value)}
                placeholder="0"
                className="input-dark text-xs"
              />
            </div>
            <div>
              <label className="text-[10px] font-bold text-[#475569] uppercase block mb-1">SKU</label>
              <input
                type="text"
                value={varSku}
                onChange={(e) => setVarSku(e.target.value)}
                placeholder="SKU"
                className="input-dark text-xs"
              />
            </div>
            <button
              type="button"
              onClick={addVariant}
              className="btn-secondary h-[46px] w-full text-xs font-bold flex items-center justify-center gap-1 cursor-pointer border border-[#E2E8F0]"
            >
              <Plus size={14} /> Add Variant
            </button>
          </div>

          {/* Variants Table List */}
          {formData.variants?.length > 0 && (
            <div className="overflow-x-auto border border-[#E2E8F0] rounded-xl mt-4">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="bg-[#F8FAFC] text-[#475569] border-b border-[#E2E8F0]">
                    <th className="p-3">Color</th>
                    <th className="p-3">Size</th>
                    <th className="p-3">Additional Price</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">SKU</th>
                    <th className="p-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]/30 text-[#2D2D2D]">
                  {formData.variants.map((v, index) => (
                    <tr key={index} className="hover:bg-[#F8FAFC]/30">
                      <td className="p-3 capitalize font-semibold">{v.color || 'N/A'}</td>
                      <td className="p-3 font-mono font-bold text-[#0F5132]">{v.size || 'N/A'}</td>
                      <td className="p-3 font-semibold">Rs. {v.additionalPrice || 0}</td>
                      <td className="p-3 font-semibold">{v.stock || 0} units</td>
                      <td className="p-3 font-mono">{v.sku || 'N/A'}</td>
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
        <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <h2 className="text-lg font-bold text-[#2D2D2D] border-b border-[#E2E8F0]/40 pb-2 flex items-center gap-2">
            <Sparkles size={18} className="text-[#0F5132]" /> Promotions & SEO Settings
          </h2>
          
          <div className="pb-2 border-b border-[#E2E8F0]/20 space-y-4">
            <div>
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Product Tags</label>
              <TagChipGroup>
                {['flash-sale', 'featured', 'new-arrival', 'best-seller'].map(tag => (
                  <TagChip
                    key={tag}
                    $active={formData.tags?.includes(tag)}
                    onClick={() => toggleTag(tag)}
                  >
                    {tag}
                  </TagChip>
                ))}
              </TagChipGroup>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {/* Sale Pricing details if tag includes flash-sale */}
              {formData.tags?.includes('flash-sale') && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-[#475569] uppercase block mb-1">Discount Price (Rs.)</label>
                    <input
                      type="number"
                      name="salePrice"
                      value={formData.salePrice}
                      onChange={handleChange}
                      placeholder="e.g. 1999"
                      className="input-dark text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-[#475569] uppercase block mb-1">Sale Expiry Date</label>
                    <input
                      type="datetime-local"
                      name="saleExpiry"
                      value={formData.saleExpiry}
                      onChange={handleChange}
                      className="input-dark text-xs"
                    />
                  </div>
                </div>
              )}

              {/* isActive toggle */}
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="isActive"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="w-4 h-4 accent-[#0F5132] cursor-pointer"
                />
                <label htmlFor="isActive" className="text-sm font-bold text-[#2D2D2D]">Active (visible to customers)</label>
              </div>
            </div>
          </div>

          {/* SEO Inputs */}
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">SEO URL Slug</label>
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
                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">SEO Meta Title</label>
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
              <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">SEO Meta Description</label>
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
        <div className="bg-white border border-[#E2E8F0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
          <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider block">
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
              className="btn-secondary px-4 py-2 text-sm cursor-pointer border border-[#E2E8F0]"
            >
              <Plus size={16} />
            </button>
          </div>
          <div className="space-y-2">
            {formData.specifications?.map((spec, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-[#F8FAFC] border border-[#E2E8F0]/60 rounded-lg p-2.5 text-xs text-[#2D2D2D]"
              >
                <div className="flex items-center gap-2">
                  <span className="font-bold text-[#475569]">{spec.key}:</span>
                  <span className="font-semibold">{spec.value}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeSpecification(index)}
                  className="text-[#475569]/60 hover:text-red-500 cursor-pointer"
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