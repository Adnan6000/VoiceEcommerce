import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ShoppingCart, Search, Filter, CheckCircle, Clock,
    Truck, XCircle, Loader2, Package, ChevronDown, Eye
} from 'lucide-react';

const AdminOrders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedOrder, setSelectedOrder] = useState(null);

    useEffect(() => {
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/orders`, config);
            setOrders(data);
        } catch (error) {
            console.error("Error fetching orders:", error);
        } finally {
            setLoading(false);
        }
    };

    const updateOrderStatus = async (orderId, status) => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/${orderId}`,
                { status },
                config
            );
            fetchOrders();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to update order');
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchesSearch =
            order._id?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.user?.name?.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const getStatusIcon = (status) => {
        switch (status) {
            case 'Delivered': return CheckCircle;
            case 'Processing': return Clock;
            case 'Shipped': return Truck;
            case 'Cancelled': return XCircle;
            default: return Package;
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Delivered': return 'text-green-400 bg-green-400/10 border-green-400/20';
            case 'Processing': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
            case 'Shipped': return 'text-blue-400 bg-blue-400/10 border-blue-400/20';
            case 'Cancelled': return 'text-red-400 bg-red-400/10 border-red-400/20';
            default: return 'text-white/30 bg-white/5 border-white/10';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="text-3xl font-black text-white flex items-center gap-3">
                    <ShoppingCart size={28} className="text-amber-400" />
                    Orders
                </h1>
                <p className="text-white/30 mt-1">{orders.length} total orders</p>
            </motion.div>

            {/* Filters */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-4"
            >
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                        <input
                            type="text"
                            placeholder="Search by order ID or customer name..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="input-dark pl-10 text-sm"
                        />
                    </div>
                    <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="input-dark text-sm w-full sm:w-48"
                    >
                        <option value="all">All Status</option>
                        <option value="Processing">Processing</option>
                        <option value="Shipped">Shipped</option>
                        <option value="Delivered">Delivered</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
            </motion.div>

            {/* Orders List */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="space-y-3"
            >
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <Loader2 size={32} className="animate-spin text-amber-400" />
                    </div>
                ) : filteredOrders.length === 0 ? (
                    <div className="glass-card p-16 text-center">
                        <ShoppingCart size={48} className="text-white/10 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-white/40">No orders found</h3>
                    </div>
                ) : (
                    <AnimatePresence>
                        {filteredOrders.map((order, index) => {
                            const StatusIcon = getStatusIcon(order.status);
                            return (
                                <motion.div
                                    key={order._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    transition={{ delay: index * 0.03 }}
                                    className="glass-card p-5 hover:border-amber-400/20 transition-all"
                                >
                                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                                        {/* Order Info */}
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <p className="text-xs font-mono text-white/20 tracking-wider">
                                                    #{order._id?.substring(0, 12)}
                                                </p>
                                                <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold border ${getStatusColor(order.status)}`}>
                                                    <StatusIcon size={10} />
                                                    {order.status || 'Processing'}
                                                </span>
                                            </div>

                                            <div className="flex items-center gap-6">
                                                <div>
                                                    <p className="text-xs text-white/30">Customer</p>
                                                    <p className="text-sm font-semibold text-white">
                                                        {order.user?.name || 'Unknown'}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-white/30">Total</p>
                                                    <p className="text-lg font-black text-amber-400">
                                                        Rs. {order.totalPrice?.toLocaleString()}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-xs text-white/30">Date</p>
                                                    <p className="text-sm text-white/60">
                                                        {new Date(order.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Actions */}
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => setSelectedOrder(order)}
                                                className="btn-ghost px-4 py-2 text-xs flex items-center gap-1"
                                            >
                                                <Eye size={14} /> View
                                            </button>
                                            <select
                                                value={order.status || 'Processing'}
                                                onChange={(e) => updateOrderStatus(order._id, e.target.value)}
                                                className="input-dark text-xs py-2 w-36"
                                            >
                                                <option value="Processing">Processing</option>
                                                <option value="Shipped">Shipped</option>
                                                <option value="Delivered">Delivered</option>
                                                <option value="Cancelled">Cancelled</option>
                                            </select>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </AnimatePresence>
                )}
            </motion.div>

            {/* Order Details Modal */}
            <AnimatePresence>
                {selectedOrder && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                        onClick={() => setSelectedOrder(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-card p-6 max-w-lg w-full max-h-[80vh] overflow-y-auto"
                            onClick={e => e.stopPropagation()}
                        >
                            <h2 className="text-xl font-bold text-white mb-4">Order Details</h2>
                            {/* Add order detail content here */}
                            <button
                                onClick={() => setSelectedOrder(null)}
                                className="btn-ghost px-4 py-2 text-sm mt-4"
                            >
                                Close
                            </button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminOrders;