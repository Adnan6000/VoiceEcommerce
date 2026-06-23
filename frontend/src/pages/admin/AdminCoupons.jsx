import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Tag, Plus, Trash2, Copy, Check, Calendar,
    Percent, Gift, Zap
} from 'lucide-react';

const AdminCoupons = () => {
    const [coupons, setCoupons] = useState([
        { id: 1, code: 'VOCOMART10', discount: '10%', type: 'percentage', validUntil: '2026-12-31', usageLimit: 100, used: 45, status: 'active' },
        { id: 2, code: 'FREESHIP', discount: 'Free Shipping', type: 'shipping', validUntil: '2026-06-30', usageLimit: 50, used: 12, status: 'active' },
        { id: 3, code: 'WELCOME500', discount: 'Rs. 500', type: 'fixed', validUntil: '2026-03-15', usageLimit: 200, used: 200, status: 'expired' },
    ]);

    const [newCoupon, setNewCoupon] = useState({
        code: '',
        discount: '',
        type: 'percentage',
        validUntil: '',
        usageLimit: ''
    });

    const [showForm, setShowForm] = useState(false);

    const handleAddCoupon = (e) => {
        e.preventDefault();
        const coupon = {
            id: Date.now(),
            ...newCoupon,
            used: 0,
            status: 'active'
        };
        setCoupons([coupon, ...coupons]);
        setNewCoupon({ code: '', discount: '', type: 'percentage', validUntil: '', usageLimit: '' });
        setShowForm(false);
    };

    const handleDelete = (id) => {
        if (window.confirm('Delete this coupon?')) {
            setCoupons(coupons.filter(c => c.id !== id));
        }
    };

    const copyToClipboard = (code) => {
        navigator.clipboard.writeText(code);
        alert('Copied to clipboard!');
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
                    <h1 className="text-3xl font-black text-white flex items-center gap-3">
                        <Tag size={28} className="text-amber-400" />
                        Coupons
                    </h1>
                    <p className="text-white/30 mt-1">Manage discount codes and promotions</p>
                </div>
                <button
                    onClick={() => setShowForm(!showForm)}
                    className="btn-primary px-6 py-3 text-sm font-bold flex items-center gap-2"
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
                        className="glass-card p-6 overflow-hidden"
                    >
                        <h2 className="text-lg font-bold text-white mb-4">Create New Coupon</h2>
                        <form onSubmit={handleAddCoupon} className="space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">Coupon Code</label>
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
                                    <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">Discount Value</label>
                                    <input
                                        type="text"
                                        required
                                        value={newCoupon.discount}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, discount: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="e.g., 10% or Rs. 500"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">Type</label>
                                    <select
                                        value={newCoupon.type}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, type: e.target.value })}
                                        className="input-dark text-sm"
                                    >
                                        <option value="percentage">Percentage</option>
                                        <option value="fixed">Fixed Amount</option>
                                        <option value="shipping">Free Shipping</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">Valid Until</label>
                                    <input
                                        type="date"
                                        required
                                        value={newCoupon.validUntil}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, validUntil: e.target.value })}
                                        className="input-dark text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-white/30 uppercase tracking-wider mb-2 block">Usage Limit</label>
                                    <input
                                        type="number"
                                        required
                                        value={newCoupon.usageLimit}
                                        onChange={(e) => setNewCoupon({ ...newCoupon, usageLimit: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="100"
                                    />
                                </div>
                            </div>
                            <div className="flex gap-3">
                                <button type="submit" className="btn-primary px-6 py-2.5 text-sm font-bold flex items-center gap-2">
                                    <Zap size={16} /> Create Coupon
                                </button>
                                <button type="button" onClick={() => setShowForm(false)} className="btn-ghost px-6 py-2.5 text-sm">
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Coupons List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <AnimatePresence>
                    {coupons.map((coupon, index) => (
                        <motion.div
                            key={coupon.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: index * 0.05 }}
                            className={`glass-card p-5 relative ${coupon.status === 'expired' ? 'opacity-50' : ''
                                }`}
                        >
                            {/* Status Badge */}
                            <div className="absolute top-4 right-4">
                                <span className={`badge ${coupon.status === 'active' ? 'badge-green' : 'badge-pink'
                                    }`}>
                                    {coupon.status}
                                </span>
                            </div>

                            {/* Coupon Icon */}
                            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400/20 to-orange-500/20 border border-amber-400/20 flex items-center justify-center mb-4">
                                {coupon.type === 'shipping' ? (
                                    <Gift size={22} className="text-amber-400" />
                                ) : (
                                    <Percent size={22} className="text-amber-400" />
                                )}
                            </div>

                            {/* Code */}
                            <div className="mb-3">
                                <button
                                    onClick={() => copyToClipboard(coupon.code)}
                                    className="flex items-center gap-2 group"
                                >
                                    <span className="text-2xl font-black font-mono text-white tracking-wider">
                                        {coupon.code}
                                    </span>
                                    <Copy size={14} className="text-white/20 group-hover:text-amber-400 transition-colors" />
                                </button>
                                <p className="text-lg font-bold text-amber-400 mt-1">{coupon.discount}</p>
                            </div>

                            {/* Details */}
                            <div className="space-y-2 mb-4">
                                <div className="flex items-center gap-2 text-xs text-white/30">
                                    <Calendar size={12} className="text-white/20" />
                                    Valid until {new Date(coupon.validUntil).toLocaleDateString()}
                                </div>
                                <div className="flex items-center gap-2 text-xs text-white/30">
                                    <Tag size={12} className="text-white/20" />
                                    {coupon.used} / {coupon.usageLimit} used
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="h-1.5 bg-white/5 rounded-full overflow-hidden mb-4">
                                <div
                                    className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full transition-all"
                                    style={{ width: `${(coupon.used / coupon.usageLimit) * 100}%` }}
                                />
                            </div>

                            {/* Delete Button */}
                            <button
                                onClick={() => handleDelete(coupon.id)}
                                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-red-400/5 text-red-400/60 hover:bg-red-400/10 hover:text-red-400 transition-all text-xs font-bold border border-red-400/10"
                            >
                                <Trash2 size={14} /> Delete Coupon
                            </button>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default AdminCoupons;