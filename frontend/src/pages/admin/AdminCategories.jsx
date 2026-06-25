import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    FolderOpen, Plus, Trash2, Edit2, Zap, Loader2, X, Image as ImageIcon
} from 'lucide-react';

const AdminCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: '',
        voice_alias: '',
        image: '',
        description: '',
        subcategories: ''
    });

    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/categories`);
            setCategories(data);
        } catch (error) {
            console.error("Error fetching categories:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleEditClick = (category) => {
        setEditingId(category._id);
        setFormData({
            name: category.name || '',
            voice_alias: category.voice_alias || '',
            image: category.image || '',
            description: category.description || '',
            subcategories: category.subcategories ? category.subcategories.join(', ') : ''
        });
        setShowForm(true);
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        const subcategoriesArray = formData.subcategories
            ? formData.subcategories.split(',').map(s => s.trim()).filter(s => s.length > 0)
            : [];

        const payload = {
            name: formData.name,
            voice_alias: formData.voice_alias,
            image: formData.image,
            description: formData.description,
            subcategories: subcategoriesArray
        };

        try {
            if (editingId) {
                // Update
                const { data } = await axios.put(
                    `${import.meta.env.VITE_BACKEND_URL}/api/categories/${editingId}`,
                    payload,
                    config
                );
                setCategories(categories.map(cat => cat._id === editingId ? data : cat));
                alert('Category updated successfully!');
            } else {
                // Create
                const { data } = await axios.post(
                    `${import.meta.env.VITE_BACKEND_URL}/api/categories`,
                    payload,
                    config
                );
                setCategories([data, ...categories]);
                alert('Category created successfully!');
            }
            // Reset
            setFormData({ name: '', voice_alias: '', image: '', description: '', subcategories: '' });
            setEditingId(null);
            setShowForm(false);
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to save category');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this category?')) {
            try {
                await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/categories/${id}`, config);
                setCategories(categories.filter(cat => cat._id !== id));
            } catch (error) {
                alert(error.response?.data?.message || 'Failed to delete category');
            }
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-black text-slate-800 flex items-center gap-3">
                        <FolderOpen size={28} className="text-amber-500" />
                        Categories
                    </h1>
                    <p className="text-slate-500 mt-1">Manage store categories and voice keywords</p>
                </div>
                <button
                    onClick={() => {
                        setEditingId(null);
                        setFormData({ name: '', voice_alias: '', image: '', description: '', subcategories: '' });
                        setShowForm(!showForm);
                    }}
                    className="btn-primary px-6 py-3 text-sm font-bold flex items-center gap-2"
                >
                    <Plus size={18} /> Create Category
                </button>
            </motion.div>

            {/* Slide-down Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="glass-card p-6 overflow-hidden"
                    >
                        <h2 className="text-lg font-bold text-slate-800 mb-4">
                            {editingId ? 'Edit Category' : 'Create New Category'}
                        </h2>
                        <form onSubmit={handleFormSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Category Name *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="e.g., Sneakers"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Voice Alias (AI command match) *</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.voice_alias}
                                        onChange={(e) => setFormData({ ...formData, voice_alias: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="e.g., kicks, shoes, joggers"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Image URL</label>
                                    <input
                                        type="text"
                                        value={formData.image}
                                        onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="https://example.com/image.jpg"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Subcategories (comma separated list)</label>
                                    <input
                                        type="text"
                                        value={formData.subcategories}
                                        onChange={(e) => setFormData({ ...formData, subcategories: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="e.g. Shirts, T-Shirts, Hoodies, Sneakers"
                                    />
                                </div>
                                <div className="sm:col-span-2">
                                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 block">Description</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="input-dark text-sm"
                                        rows="3"
                                        placeholder="Enter category description..."
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="submit" className="btn-primary px-6 py-2.5 text-sm font-bold flex items-center gap-2">
                                    <Zap size={16} /> {editingId ? 'Save Changes' : 'Create Category'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingId(null);
                                    }}
                                    className="btn-ghost px-6 py-2.5 text-sm"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* List */}
            {loading ? (
                <div className="flex items-center justify-center py-16">
                    <Loader2 size={32} className="animate-spin text-amber-400" />
                </div>
            ) : categories.length === 0 ? (
                <div className="text-center py-16 glass-card">
                    <FolderOpen size={48} className="text-white/10 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-white/40">No categories found</h3>
                    <p className="text-white/20 text-sm mt-2">Click Create Category to add your first store category.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {categories.map((cat, idx) => (
                        <motion.div
                            key={cat._id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="glass-card p-6 flex flex-col h-full justify-between"
                        >
                            <div>
                                <div className="flex justify-between items-start mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-slate-50 border border-slate-200/60 overflow-hidden flex items-center justify-center">
                                        {cat.image ? (
                                            <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                                        ) : (
                                            <ImageIcon size={20} className="text-slate-450" />
                                        )}
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            onClick={() => handleEditClick(cat)}
                                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-amber-600 transition-colors"
                                            title="Edit Category"
                                        >
                                            <Edit2 size={16} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(cat._id)}
                                            className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 hover:text-red-600 transition-colors"
                                            title="Delete Category"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>

                                <h3 className="text-xl font-bold text-slate-800 mb-1">{cat.name}</h3>
                                <p className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200/50 px-2 py-1 rounded-md inline-block font-mono mb-3">
                                    Voice Alias: {cat.voice_alias}
                                </p>
                                {cat.subcategories && cat.subcategories.length > 0 && (
                                    <div className="mb-3">
                                        <span className="text-[10px] text-slate-500 uppercase font-bold tracking-wider block mb-1">Subcategories:</span>
                                        <div className="flex flex-wrap gap-1">
                                            {cat.subcategories.map(sub => (
                                                <span key={sub} className="text-[10px] bg-slate-100 border border-slate-200 text-slate-700 font-medium px-2 py-0.5 rounded-full font-sans">
                                                    {sub}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                <p className="text-slate-600 text-xs line-clamp-3 leading-relaxed">
                                    {cat.description || 'No description provided.'}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminCategories;
