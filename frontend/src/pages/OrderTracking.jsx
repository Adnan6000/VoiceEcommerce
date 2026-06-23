import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Package, Truck, CreditCard, CheckCircle2,
  AlertCircle, Search, Calendar, MapPin, ShieldCheck,
  ChevronRight, ArrowLeft
} from 'lucide-react';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const OrderTracking = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const orderIdParam = searchParams.get('id') || '';

  const [orderId, setOrderId] = useState(orderIdParam);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchTrackingInfo = async (idToFetch) => {
    if (!idToFetch || idToFetch.trim().length !== 24) {
      setError('Please enter a valid 24-character Order ID.');
      setOrder(null);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const { data } = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/api/orders/${idToFetch.trim()}/track`
      );
      setOrder(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Order not found. Please check the ID.');
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (orderIdParam) {
      fetchTrackingInfo(orderIdParam);
    }
  }, [orderIdParam]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (orderId.trim()) {
      setSearchParams({ id: orderId.trim() });
    }
  };

  // Determine active steps for progress tracker
  const getStepStatus = (stepName) => {
    if (!order) return 'upcoming';
    switch (stepName) {
      case 'Ordered':
        return 'completed';
      case 'Paid':
        return order.isPaid ? 'completed' : 'upcoming';
      case 'Shipped':
        return order.isShipped ? 'completed' : (order.isPaid ? 'active' : 'upcoming');
      case 'Delivered':
        return order.isDelivered ? 'completed' : (order.isShipped ? 'active' : 'upcoming');
      default:
        return 'upcoming';
    }
  };

  const steps = [
    { name: 'Ordered', desc: 'Order Placed & Confirmed', icon: Package, date: order?.createdAt },
    { name: 'Paid', desc: 'Payment Approved', icon: CreditCard, date: order?.paidAt },
    { name: 'Shipped', desc: 'Handed over to Courier', icon: Truck, date: order?.shippedAt },
    { name: 'Delivered', desc: 'Successfully Delivered', icon: CheckCircle2, date: order?.deliveredAt }
  ];

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8">
      <SEO title="Track Your Order" description="Check real-time delivery status of your order at VocoMart" />

      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-medium text-white/40 hover:text-white transition-colors mb-2 group"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </button>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Truck className="text-cyan-400" size={28} />
            Real-Time Order Tracking
          </h1>
          <p className="text-xs text-white/30">Enter your order ID below to check shipment status</p>
        </div>
      </div>

      {/* Search Input Box */}
      <div className="glass-card p-6 mb-8 border border-white/10" style={{ borderRadius: '20px' }}>
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
            <input
              type="text"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              placeholder="e.g. 64b8f04bc7a1a0f9b3e100e4"
              className="w-full bg-white/5 border border-white/10 rounded-xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-cyan-400/50 transition-colors placeholder:text-white/20"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="btn-primary px-8 py-3 rounded-xl font-bold text-sm tracking-wider uppercase flex items-center justify-center gap-2"
          >
            {loading ? 'Tracking...' : 'Track Status'}
          </button>
        </form>
        {error && (
          <div className="mt-4 flex items-center gap-2 text-xs text-red-400 font-semibold bg-red-400/5 border border-red-400/10 p-3 rounded-xl">
            <AlertCircle size={14} />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Tracking Result View */}
      {order && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Main Info Card */}
          <div className="glass-card p-6 border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-6" style={{ borderRadius: '20px' }}>
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-cyan-400 tracking-widest uppercase">Order Receipt</span>
              <h2 className="text-xl font-black text-white truncate max-w-xs md:max-w-md">ID: {order._id}</h2>
              <p className="text-xs text-white/40 flex items-center gap-1.5">
                <Calendar size={13} /> Placed on {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs text-white/30 uppercase tracking-widest font-bold">Total Bill</p>
              <p className="text-2xl font-black grad-text">Rs. {order.totalPrice.toLocaleString()}</p>
            </div>
          </div>

          {/* Stepper Progress */}
          <div className="glass-card p-6 md:p-8 border border-white/10" style={{ borderRadius: '20px' }}>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
              {steps.map((step, idx) => {
                const status = getStepStatus(step.name);
                const Icon = step.icon;
                return (
                  <div key={idx} className="flex flex-col items-center text-center relative z-10">
                    {/* Circle Icon wrapper */}
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center border transition-all duration-300 ${
                        status === 'completed'
                          ? 'bg-cyan-400/10 border-cyan-400 text-cyan-400'
                          : status === 'active'
                          ? 'bg-amber-400/10 border-amber-400 text-amber-400 animate-pulse'
                          : 'bg-white/5 border-white/10 text-white/20'
                      }`}
                    >
                      <Icon size={20} />
                    </div>

                    {/* Step name */}
                    <span className="text-xs font-bold text-white mt-3">{step.name}</span>
                    <span className="text-[10px] text-white/30 mt-1 max-w-[150px]">{step.desc}</span>

                    {/* Step Date */}
                    {step.date && (
                      <span className="text-[9px] font-mono text-cyan-400/50 mt-1.5">
                        {new Date(step.date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Connecting line for stepper (Desktop only) */}
              <div className="absolute top-6 left-6 right-6 h-0.5 bg-white/10 -z-0 hidden md:block" />
            </div>
          </div>

          {/* Courier & Shipping Details */}
          {order.trackingId && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 border border-white/10 flex items-start gap-4" style={{ borderRadius: '20px' }}>
                <div className="w-10 h-10 rounded-xl bg-cyan-400/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 shrink-0">
                  <Truck size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1">Carrier Information</h4>
                  <p className="text-sm text-white font-bold">{order.courierService || 'TCS Express'}</p>
                  <p className="text-xs text-white/60 mt-1">
                    Tracking ID: <span className="font-mono text-cyan-400 font-bold bg-cyan-400/10 px-2 py-0.5 rounded">{order.trackingId}</span>
                  </p>
                </div>
              </div>

              <div className="glass-card p-6 border border-white/10 flex items-start gap-4" style={{ borderRadius: '20px' }}>
                <div className="w-10 h-10 rounded-xl bg-purple-400/10 border border-purple-400/20 flex items-center justify-center text-purple-400 shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white/40 uppercase tracking-wider mb-1">Current Status Log</h4>
                  <p className="text-sm text-white font-bold">
                    {order.isDelivered
                      ? 'Package Delivered Successfully'
                      : order.isShipped
                      ? 'In Transit to Destination'
                      : 'Processing Warehouse Dispatch'}
                  </p>
                  <p className="text-xs text-white/60 mt-1">
                    Estimated Time: {order.isDelivered ? 'Arrived' : '2-3 Business Days'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Items Summary list */}
          <div className="glass-card p-6 border border-white/10" style={{ borderRadius: '20px' }}>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Package Contents</h3>
            <div className="divide-y divide-white/10">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="text-sm font-bold text-white truncate">{item.name}</p>
                    <p className="text-xs text-white/30 flex items-center gap-2 mt-0.5">
                      {item.color && <span>Color: {item.color}</span>}
                      {item.size && <span>Size: {item.size}</span>}
                      <span>Qty: {item.qty}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-white">Rs. {(item.priceAtPurchase * item.qty).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default OrderTracking;
