import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Plus, Edit2, Trash2, Search, Filter, Package,
    Loader2, Zap, ChevronDown
} from 'lucide-react';

const AdminProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterCategory, setFilterCategory] = useState('all');
    const [filterStock, setFilterStock] = useState('all');
    const navigate = useNavigate();

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`, config);
            setProducts(data);
        } catch (error) {
            console.error("Error fetching products:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this product?')) {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`, config);
                setProducts(products.filter(p => p._id !== id));
            } catch (error) {
                alert(error.response?.data?.message || 'Failed to delete product');
            }
        }
    };

    const filteredProducts = products.filter(product => {
        const matchesSearch = product.name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesCategory = filterCategory === 'all' || product.category?.name === filterCategory;
        
        let matchesStock = true;
        if (filterStock === 'in') {
            matchesStock = product.countInStock > 10;
        } else if (filterStock === 'low') {
            matchesStock = product.countInStock > 0 && product.countInStock <= 10;
        } else if (filterStock === 'out') {
            matchesStock = product.countInStock === 0;
        }
        
        return matchesSearch && matchesCategory && matchesStock;
    });

    const categories = [...new Set(products.map(p => p.category?.name).filter(Boolean))];

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#F3C5D0] pb-6"
            >
                <div>
                    <h1 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
                        <Package size={28} className="text-[#E91E8C]" />
                        Products Inventory
                    </h1>
                    <p className="text-[#7B5C6E] mt-1 font-medium">{filteredProducts.length} total products filtered</p>
                </div>
                <Link
                    to="/admin/add-product"
                    className="btn-primary px-6 py-3 text-sm font-bold flex items-center gap-2 cursor-pointer"
                >
                    <Plus size={18} /> Add Product
                </Link>
            </motion.div>

            {/* Filters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white border border-[#F3C5D0] rounded-[14px] p-4 shadow-[0_4px_16px_rgba(233,30,99,0.08)]"
            >
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#7B5C6E]/40" />
                        <input
                            type="text"
                            placeholder="Search products by name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-dark pl-10 text-sm"
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                        <select
                            value={filterCategory}
                            onChange={(e) => setFilterCategory(e.target.value)}
                            className="input-dark text-sm w-full sm:w-48 cursor-pointer"
                        >
                            <option value="all">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        <select
                            value={filterStock}
                            onChange={(e) => setFilterStock(e.target.value)}
                            className="input-dark text-sm w-full sm:w-48 cursor-pointer"
                        >
                            <option value="all">All Stock Levels</option>
                            <option value="in">In Stock (&gt;10)</option>
                            <option value="low">Low Stock (1-10)</option>
                            <option value="out">Out of Stock</option>
                        </select>
                    </div>
                </div>
            </motion.div>

            {/* Products Table */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white border border-[#F3C5D0] rounded-[14px] overflow-hidden shadow-[0_4px_16px_rgba(233,30,99,0.08)]"
            >
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 size={32} className="animate-spin text-[#E91E8C]" />
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-16">
                        <Package size={48} className="text-[#7B5C6E]/30 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-[#7B5C6E]">No products found</h3>
                        <p className="text-[#7B5C6E]/60 text-sm mt-1">Try adjusting your search or filters</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="border-b border-[#F3C5D0]/60 bg-[#FFF5F7]">
                                    <th className="text-left p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Product</th>
                                    <th className="text-left p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Category</th>
                                    <th className="text-left p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Price</th>
                                    <th className="text-left p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Stock</th>
                                    <th className="text-right p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#F3C5D0]/40">
                                <AnimatePresence>
                                    {filteredProducts.map((product, index) => (
                                        <motion.tr
                                            key={product._id}
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            exit={{ opacity: 0, x: -20 }}
                                            transition={{ delay: index * 0.03 }}
                                            className="hover:bg-[#FFF5F7]/30 transition-colors"
                                        >
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-[#FFF5F7] border border-[#F3C5D0] flex items-center justify-center overflow-hidden">
                                                        {product.image || (product.images && product.images[0]) ? (
                                                            <img src={product.image || product.images[0]} alt={product.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <Package size={18} className="text-[#7B5C6E]/30" />
                                                        )}
                                                    </div>
                                                    <span className="text-sm font-bold text-[#2D2D2D]">{product.name}</span>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-xs bg-[#FFF5F7] border border-[#F3C5D0]/60 text-[#7B5C6E] px-2 py-0.5 rounded-[12px] font-semibold">
                                                    {product.category?.name || 'N/A'}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span className="text-sm font-extrabold text-[#E91E8C]">
                                                    Rs. {product.price?.toLocaleString()}
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <span 
                                                    className="badge px-2.5 py-1 text-[11px] font-semibold rounded-[20px]"
                                                    style={{
                                                        backgroundColor: product.countInStock > 10
                                                            ? '#D1FAE5'
                                                            : product.countInStock > 0
                                                                ? '#FEF3C7'
                                                                : '#FEE2E2',
                                                        color: product.countInStock > 10
                                                            ? '#065F46'
                                                            : product.countInStock > 0
                                                                ? '#D97706'
                                                                : '#991B1B'
                                                    }}
                                                >
                                                    {product.countInStock || 0} in stock
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button
                                                        onClick={() => navigate(`/admin/edit-product/${product._id}`)}
                                                        className="p-2 rounded-lg hover:bg-[#FFF5F7] text-[#7B5C6E]/60 hover:text-[#E91E8C] transition-all cursor-pointer border border-transparent hover:border-[#F3C5D0]"
                                                    >
                                                        <Edit2 size={15} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(product._id)}
                                                        className="p-2 rounded-lg hover:bg-[#FFF5F7] text-[#7B5C6E]/60 hover:text-red-600 transition-all cursor-pointer border border-transparent hover:border-[#F3C5D0]"
                                                    >
                                                        <Trash2 size={15} />
                                                    </button>
                                                </div>
                                            </td>
                                        </motion.tr>
                                    ))}
                                </AnimatePresence>
                            </tbody>
                        </table>
                    </div>
                )}
            </motion.div>
        </div>
    );
};

export default AdminProducts;