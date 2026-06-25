import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Tag, Plus, Trash2, Copy, Check, Calendar,
    Percent, Gift, Zap
} from 'lucide-react';

const AdminCoupons = () => {
    const [coupons, setCoupons] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newCoupon, setNewCoupon] = useState({
        code: '',
        discountValue: '',
        discountType: 'percentage',
        expiryDate: '',
        usageLimit: '',
        minOrderValue: 0
    });
    const [showForm, setShowForm] = useState(false);

    const getHeaders = () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        return {
            headers: {
                Authorization: `Bearer ${userInfo?.token}`
            }
        };
    };

    const fetchCoupons = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/coupons`,
                getHeaders()
            );
            setCoupons(data);
        } catch (error) {
            console.error('Error fetching coupons:', error);
            alert(error.response?.data?.message || 'Error fetching coupons');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCoupons();
    }, []);

    const handleAddCoupon = async (e) => {
        e.preventDefault();
        try {
            const body = {
                code: newCoupon.code,
                discountType: newCoupon.discountType,
                discountValue: newCoupon.discountType === 'shipping' ? 0 : Number(newCoupon.discountValue),
                expiryDate: newCoupon.expiryDate,
                usageLimit: newCoupon.usageLimit ? Number(newCoupon.usageLimit) : null,
                minOrderValue: Number(newCoupon.minOrderValue) || 0
            };

            await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/coupons`,
                body,
                getHeaders()
            );

            fetchCoupons();
            setNewCoupon({
                code: '',
                discountValue: '',
                discountType: 'percentage',
                expiryDate: '',
                usageLimit: '',
                minOrderValue: 0
            });
            setShowForm(false);
        } catch (error) {
            console.error('Error adding coupon:', error);
            alert(error.response?.data?.message || 'Error adding coupon');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this coupon?')) {
            try {
                await axios.delete(
                    `${import.meta.env.VITE_BACKEND_URL}/api/coupons/${id}`,
                    getHeaders()
                );
                fetchCoupons();
            } catch (error) {
                console.error('Error deleting coupon:', error);
                alert(error.response?.data?.message || 'Error deleting coupon');
            }
        }
    };

    const copyToClipboard = (code) => {
        navigator.clipboard.writeText(code);
        alert(`Copied code "${code}" to clipboard!`);
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6"
            >
                <div>
                    <h1 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
                        <Tag size={28} className="text-[#0F5132]" />
                        Coupons Management
                    </h1>
                    <p className="text-[#475569] mt-1 font-medium">Manage discount codes and promotions</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary px-6 py-3 text-sm font-bold flex items-center gap-2 cursor-pointer"
                >
                    <Plus size={18} /> Create Coupon
                </button>
            </motion.div>

            {/* Create Coupon Form */}
            <AnimatePresence>
                {showForm && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] overflow-hidden"
                    >
                        <h2 className="text-lg font-bold text-[#2D2D2D] mb-4">Create New Coupon</h2>
                        <form onSubmit={handleAddCoupon} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Coupon Code</label>
                                    <input
                                        type="text"
                                        required
                                        value={newCoupon.code}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value.toUpperCase() })}
                                        className="input-dark text-sm"
                                        placeholder="e.g., SUMMER20"
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Type</label>
                                    <select
                                        value={newCoupon.discountType}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })}
                                        className="input-dark text-sm"
                                    >
                                        <option value="percentage">Percentage</option>
                                        <option value="fixed">Fixed Amount</option>
                                        <option value="shipping">Free Shipping</option>
                                    </select>
                                </div>
                                {newCoupon.discountType !== 'shipping' && (
                                    <div>
                                        <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Discount Value</label>
                                        <input
                                            type="number"
                                            required
                                            value={newCoupon.discountValue}
                                            onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })}
                                            className="input-dark text-sm"
                                            placeholder={newCoupon.discountType === 'percentage' ? 'e.g., 10 (for 10%)' : 'e.g., 500 (for Rs. 500)'}
                                        />
                                    </div>
                                )}
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Min Order Value (Rs.)</label>
                                    <input
                                        type="number"
                                        value={newCoupon.minOrderValue}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, minOrderValue: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="e.g., 1000"
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Valid Until</label>
                                    <input
                                        type="date"
                                        required
                                        value={newCoupon.expiryDate}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, expiryDate: e.target.value })}
                                        className="input-dark text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Usage Limit</label>
                                    <input
                                        type="number"
                                        value={newCoupon.usageLimit}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="Optional, e.g., 100"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2">
                                <button type="submit" className="btn-primary px-6 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer">
                                    <Zap size={16} /> Create Coupon
                                </button>
                                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost px-6 py-2.5 text-sm cursor-pointer">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Coupons List */}
            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <div className="w-8 h-8 border-4 border-[#0F5132] border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : coupons.length === 0 ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[14px] p-12 text-center shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                    <Tag size={48} className="mx-auto text-[#475569]/40 mb-4" />
                    <p className="text-[#475569] font-medium">No coupons found. Click Create Coupon to add one.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence>
                        {coupons.map((coupon, index) => {
                            const isExpired = new Date(coupon.expiryDate) < new Date();
                            const statusText = coupon.isActive && !isExpired ? 'active' : 'expired';
                            const limit = coupon.usageLimit || Infinity;
                            const percentUsed = limit === Infinity ? 0 : Math.min((coupon.usedCount / limit) * 100, 100);

                            return (
                                <motion.div
                                    key={coupon._id}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    transition={{ delay: index * 0.05 }}
                                    className={`bg-white border border-[#E2E8F0] rounded-[14px] p-5 relative shadow-[0_4px_16px_rgba(233,30,99,0.08)] flex flex-col justify-between hover:scale-[1.02] transition-transform ${isExpired ? 'opacity-60' : ''}`}
                                >
                                    {/* Top Info */}
                                    <div>
                                        {/* Status Badge */}
                                        <div className="absolute top-4 right-4">
                                            <span 
                                                className="badge px-3 py-1 text-[12px] font-semibold tracking-normal rounded-[20px]"
                                                style={{
                                                    backgroundColor: statusText === 'active' ? '#D1FAE5' : '#FEE2E2',
                                                    color: statusText === 'active' ? '#065F46' : '#991B1B'
                                                }}
                                            >
                                                {statusText}
                                            </span>
                                        </div>

                                        {/* Coupon Icon */}
                                        <div className="w-12 h-12 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center mb-4 badge text-[#0F5132]">
                                            {coupon.discountType === 'shipping' ? (
                                                <Gift size={22} className="text-[#0F5132]" />
                                            ) : (
                                                <Percent size={22} className="text-[#0F5132]" />
                                            )}
                                        </div>

                                        {/* Code */}
                                        <div className="mb-3">
                                            <button
                                                onClick={() => copyToClipboard(coupon.code)}
                                                className="flex items-center gap-2 group cursor-pointer"
                                            >
                                                <span className="text-[22px] font-bold font-mono text-[#2D2D2D] tracking-wider">
                                                    {coupon.code}
                                                </span>
                                                <Copy size={14} className="text-[#475569]/40 group-hover:text-[#0F5132] transition-colors" />
                                            </button>
                                            <p className="text-lg font-bold text-[#0F5132] mt-1">
                                                {coupon.discountType === 'shipping' ? 'Free Shipping' : 
                                                 coupon.discountType === 'percentage' ? `${coupon.discountValue}% Off` : 
                                                 `Rs. ${coupon.discountValue} Off`}
                                            </p>
                                        </div>

                                        {/* Details */}
                                        <div className="space-y-1 mb-4 text-[13px] text-[#475569] font-medium">
                                            <div className="flex items-center gap-2">
                                                <Calendar size={12} className="text-[#475569]/50" />
                                                Valid until {new Date(coupon.expiryDate).toLocaleDateString()}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Tag size={12} className="text-[#475569]/50" />
                                                {coupon.usedCount} / {coupon.usageLimit || '∞'} used
                                            </div>
                                            {coupon.minOrderValue > 0 && (
                                                <div className="text-[12px] text-[#475569]/80">
                                                    Min Order: Rs. {coupon.minOrderValue}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Bottom Button + Progress */}
                                    <div>
                                        {/* Progress Bar */}
                                        {coupon.usageLimit && (
                                            <div className="h-1.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-full overflow-hidden mb-4">
                                                <div
                                                    className="h-full rounded-full transition-all"
                                                    style={{ 
                                                        width: `${percentUsed}%`,
                                                        background: 'linear-gradient(to right, #0F5132, #064E3B)'
                                                    }}
                                                />
                                            </div>
                                        )}

                                        {/* Delete Button */}
                                        <button
                                            onClick={() => handleDelete(coupon._id)}
                                            className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-[#0F5132] bg-[#FFF0F4] border border-[#E2E8F0] hover:bg-[#0F5132]/15 transition-all text-xs font-bold cursor-pointer"
                                        >
                                            <Trash2 size={14} /> Delete Coupon
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                </div>
            )}
        </div>
    );
};

export default AdminCoupons;