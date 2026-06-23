import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import {
  Package, Truck, CreditCard, CheckCircle2,
  AlertCircle, Search, Calendar, MapPin, ShieldCheck,
  ChevronRight, ArrowLeft, RotateCcw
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

  // Refund-related states
  const [policy, setPolicy] = useState(null);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState('');
  const [refundMethod, setRefundMethod] = useState('');
  const [proofImages, setProofImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submittingRefund, setSubmittingRefund] = useState(false);
  const [refundError, setRefundError] = useState('');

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

  // Fetch refund policy if order is delivered
  useEffect(() => {
    if (order && order.isDelivered) {
      const fetchPolicy = async () => {
        try {
          const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/refund/policy`);
          setPolicy(data);
          if (data?.refundMethods && data.refundMethods.length > 0) {
            setRefundMethod(data.refundMethods[0]);
          }
        } catch (err) {
          console.error("Error fetching refund policy:", err);
        }
      };
      fetchPolicy();
    }
  }, [order]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (orderId.trim()) {
      setSearchParams({ id: orderId.trim() });
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploading(true);
    setRefundError('');
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo?.token}`
        }
      };
      const { data } = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/upload/proof`, formData, config);
      setProofImages(prev => [...prev, data.imageUrl]);
    } catch (err) {
      setRefundError(err.response?.data?.message || 'Failed to upload image. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const removeUploadedImage = (indexToRemove) => {
    setProofImages(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const handleRefundSubmit = async (e) => {
    e.preventDefault();
    if (!refundReason.trim()) {
      setRefundError('Please explain the reason for your refund request.');
      return;
    }
    if (policy?.requiresProof && proofImages.length === 0) {
      setRefundError('Please upload at least one proof image.');
      return;
    }

    setSubmittingRefund(true);
    setRefundError('');
    try {
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const config = {
        headers: {
          Authorization: `Bearer ${userInfo?.token}`
        }
      };
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/refund/request`,
        {
          orderId: order._id,
          reason: refundReason,
          proofImages,
          requestedMethod: refundMethod
        },
        config
      );

      // Refresh tracking info
      await fetchTrackingInfo(order._id);
      setShowRefundModal(false);
      setRefundReason('');
      setProofImages([]);
    } catch (err) {
      setRefundError(err.response?.data?.message || 'Failed to submit refund request.');
    } finally {
      setSubmittingRefund(false);
    }
  };

  const isRefundEligible = () => {
    if (!order || !order.isDelivered || !policy) return false;
    const deliveredDate = new Date(order.deliveredAt || order.updatedAt);
    const diffTime = Math.abs(new Date() - deliveredDate);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays <= policy.returnWindowDays;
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
            <Truck className="text-[#E91E8C]" size={28} />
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
              className="w-full bg-white/5 border border-[#F3C5D0] rounded-xl pl-12 pr-4 py-3 text-sm text-white focus:outline-none focus:border-[#E91E8C] transition-colors placeholder:text-white/20"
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
          <div className="glass-card p-6 border border-[#F3C5D0] bg-white flex flex-col md:flex-row md:items-center justify-between gap-6" style={{ borderRadius: '20px' }}>
            <div className="space-y-1.5">
              <span className="text-[10px] font-bold text-[#E91E8C] tracking-widest uppercase">Order Receipt</span>
              <h2 className="text-xl font-black text-[#2D2D2D] truncate max-w-xs md:max-w-md">ID: {order._id}</h2>
              <p className="text-xs text-[#7B5C6E] flex items-center gap-1.5">
                <Calendar size={13} /> Placed on {new Date(order.createdAt).toLocaleDateString()}
              </p>
            </div>
            <div className="text-left md:text-right">
              <p className="text-xs text-[#7B5C6E] uppercase tracking-widest font-bold">Total Bill</p>
              <p className="text-2xl font-black grad-text">Rs. {order.totalPrice.toLocaleString()}</p>
            </div>
          </div>

          {/* Stepper Progress */}
          <div className="glass-card p-6 md:p-8 border border-[#F3C5D0] bg-white" style={{ borderRadius: '20px' }}>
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
                          ? 'bg-[#E91E8C]/10 border-[#E91E8C] text-[#E91E8C]'
                          : status === 'active'
                          ? 'bg-amber-400/10 border-amber-400 text-amber-400 animate-pulse'
                          : 'bg-white/5 border-white/10 text-white/20'
                      }`}
                    >
                      <Icon size={20} />
                    </div>

                    {/* Step name */}
                    <span className="text-xs font-bold text-[#2D2D2D] mt-3">{step.name}</span>
                    <span className="text-[10px] text-[#7B5C6E] mt-1 max-w-[150px]">{step.desc}</span>

                    {/* Step Date */}
                    {step.date && (
                      <span className="text-[9px] font-mono text-[#E91E8C]/50 mt-1.5">
                        {new Date(step.date).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                );
              })}

              {/* Connecting line for stepper (Desktop only) */}
              <div className="absolute top-6 left-6 right-6 h-0.5 bg-[#F3C5D0] -z-0 hidden md:block" />
            </div>
          </div>

          {/* Courier & Shipping Details */}
          {order.trackingId && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="glass-card p-6 border border-[#F3C5D0] bg-white flex items-start gap-4" style={{ borderRadius: '20px' }}>
                <div className="w-10 h-10 rounded-xl bg-[#E91E8C]/10 border border-[#E91E8C]/20 flex items-center justify-center text-[#E91E8C] shrink-0">
                  <Truck size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#7B5C6E] uppercase tracking-wider mb-1">Carrier Information</h4>
                  <p className="text-sm text-[#2D2D2D] font-bold">{order.courierService || 'TCS Express'}</p>
                  <p className="text-xs text-[#7B5C6E] mt-1">
                    Tracking ID: <span className="font-mono text-[#E91E8C] font-bold bg-[#E91E8C]/10 px-2 py-0.5 rounded">{order.trackingId}</span>
                  </p>
                </div>
              </div>

              <div className="glass-card p-6 border border-[#F3C5D0] bg-white flex items-start gap-4" style={{ borderRadius: '20px' }}>
                <div className="w-10 h-10 rounded-xl bg-purple-400/10 border border-purple-400/20 flex items-center justify-center text-purple-400 shrink-0">
                  <MapPin size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-[#7B5C6E] uppercase tracking-wider mb-1">Current Status Log</h4>
                  <p className="text-sm text-[#2D2D2D] font-bold">
                    {order.isDelivered
                      ? 'Package Delivered Successfully'
                      : order.isShipped
                      ? 'In Transit to Destination'
                      : 'Processing Warehouse Dispatch'}
                  </p>
                  <p className="text-xs text-[#7B5C6E] mt-1">
                    Estimated Time: {order.isDelivered ? 'Arrived' : '2-3 Business Days'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Refund Section */}
          {order.refund ? (
            <div className="glass-card p-6 border border-[#F3C5D0] bg-white flex flex-col gap-4" style={{ borderRadius: '20px' }}>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#E91E8C]/10 border border-[#E91E8C]/20 flex items-center justify-center text-[#E91E8C]">
                  <RotateCcw size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold uppercase tracking-wider text-[#2D2D2D]">Refund Request Status</h3>
                  <p className="text-xs text-[#7B5C6E]">Submitted on {new Date(order.refund.requestedAt || order.refund.createdAt || Date.now()).toLocaleDateString()}</p>
                </div>
                <span className={`ml-auto px-3 py-1 rounded-full text-xs font-bold ${
                  order.refund.status === 'Approved' || order.refund.status === 'Processed'
                    ? 'bg-green-100 text-green-800'
                    : order.refund.status === 'Rejected'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-amber-100 text-amber-800'
                }`}>
                  {order.refund.status}
                </span>
              </div>
              
              <div className="border-t border-[#F3C5D0] pt-3 text-xs space-y-2 text-[#7B5C6E]">
                <p><strong className="text-[#2D2D2D]">Reason:</strong> {order.refund.reason}</p>
                <p><strong className="text-[#2D2D2D]">Refund Method:</strong> {order.refund.requestedMethod}</p>
                {order.refund.adminNote && (
                  <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-955 font-semibold">
                    <strong className="block text-amber-900 font-bold mb-0.5">Admin Response:</strong>
                    {order.refund.adminNote}
                  </div>
                )}
                {order.refund.proofImages && order.refund.proofImages.length > 0 && (
                  <div className="mt-2">
                    <strong className="text-[#2D2D2D] block mb-1">Uploaded Proofs:</strong>
                    <div className="flex flex-wrap gap-2">
                      {order.refund.proofImages.map((img, idx) => (
                        <img key={idx} src={img.startsWith('http') ? img : `${import.meta.env.VITE_BACKEND_URL}${img}`} alt="Proof" className="w-16 h-16 object-cover rounded-lg border border-[#F3C5D0]" />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : isRefundEligible() ? (
            <div className="glass-card p-6 border border-[#F3C5D0] bg-white flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderRadius: '20px' }}>
              <div className="space-y-1 text-left">
                <h3 className="text-sm font-bold uppercase tracking-wider text-[#2D2D2D]">Need to Return?</h3>
                <p className="text-xs text-[#7B5C6E]">
                  You are eligible to request a refund for this order within {policy.returnWindowDays} days of delivery.
                </p>
              </div>
              <button
                onClick={() => setShowRefundModal(true)}
                className="btn-primary px-6 py-2.5 rounded-xl font-bold text-xs tracking-wider uppercase flex items-center justify-center gap-2"
              >
                <RotateCcw size={14} />
                Request Refund
              </button>
            </div>
          ) : order.isDelivered && policy ? (
            <div className="glass-card p-6 border border-dashed border-[#F3C5D0] bg-white/50 text-center" style={{ borderRadius: '20px' }}>
              <p className="text-xs text-[#7B5C6E]">
                The return window for this order has expired (Delivered more than {policy.returnWindowDays} days ago).
              </p>
            </div>
          ) : null}

          {/* Items Summary list */}
          <div className="glass-card p-6 border border-[#F3C5D0] bg-white" style={{ borderRadius: '20px' }}>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#2D2D2D] mb-4">Package Contents</h3>
            <div className="divide-y divide-[#F3C5D0]">
              {order.items?.map((item, idx) => (
                <div key={idx} className="flex items-center gap-4 py-3 first:pt-0 last:pb-0">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-50 border border-[#F3C5D0] flex items-center justify-center shrink-0">
                    <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-grow min-w-0">
                    <p className="text-sm font-bold text-[#2D2D2D] truncate">{item.name}</p>
                    <p className="text-xs text-[#7B5C6E] flex items-center gap-2 mt-0.5">
                      {item.color && <span>Color: {item.color}</span>}
                      {item.size && <span>Size: {item.size}</span>}
                      <span>Qty: {item.qty}</span>
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-[#2D2D2D]">Rs. {(item.priceAtPurchase * item.qty).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Refund Modal */}
      {showRefundModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white border border-[#F3C5D0] rounded-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 relative">
            <button
              onClick={() => setShowRefundModal(false)}
              className="absolute top-4 right-4 text-[#7B5C6E] hover:text-[#2D2D2D] transition-colors"
            >
              <span className="text-lg font-bold">&times;</span>
            </button>
            
            <h3 className="text-lg font-black text-[#2D2D2D] flex items-center gap-2 mb-4">
              <RotateCcw className="text-[#E91E8C]" size={20} />
              Submit Refund Request
            </h3>
            
            <form onSubmit={handleRefundSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#7B5C6E] uppercase tracking-wider mb-1">
                  Reason for Return
                </label>
                <textarea
                  value={refundReason}
                  onChange={(e) => setRefundReason(e.target.value)}
                  rows={3}
                  placeholder="Please detail why you are requesting a refund..."
                  className="w-full border border-[#F3C5D0] rounded-xl p-3 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#E91E8C] transition-colors placeholder:text-[#A38F9D]"
                  required
                />
              </div>
              
              <div>
                <label className="block text-xs font-bold text-[#7B5C6E] uppercase tracking-wider mb-1">
                  Preferred Refund Method
                </label>
                <select
                  value={refundMethod}
                  onChange={(e) => setRefundMethod(e.target.value)}
                  className="w-full border border-[#F3C5D0] bg-white rounded-xl p-3 text-xs text-[#2D2D2D] focus:outline-none focus:border-[#E91E8C] transition-colors"
                >
                  {policy?.refundMethods?.map((method, idx) => (
                    <option key={idx} value={method}>{method}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-xs font-bold text-[#7B5C6E] uppercase tracking-wider mb-1 flex justify-between items-center">
                  <span>Proof Photos {policy?.requiresProof && <span className="text-red-500">*</span>}</span>
                  <span className="text-[10px] text-[#A38F9D] lowercase">(jpg, png, webp)</span>
                </label>
                
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  disabled={uploading}
                  className="hidden"
                  id="refund-file-upload"
                />
                <label
                  htmlFor="refund-file-upload"
                  className="flex items-center justify-center border-2 border-dashed border-[#F3C5D0] hover:border-[#E91E8C] rounded-xl p-4 cursor-pointer text-xs text-[#7B5C6E] bg-slate-50 transition-colors"
                >
                  {uploading ? 'Uploading image...' : 'Click to Upload Proof Image'}
                </label>
                
                {proofImages.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {proofImages.map((img, idx) => (
                      <div key={idx} className="relative w-16 h-16 rounded-lg border border-[#F3C5D0] overflow-hidden">
                        <img src={img.startsWith('http') ? img : `${import.meta.env.VITE_BACKEND_URL}${img}`} alt="Uploaded proof" className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => removeUploadedImage(idx)}
                          className="absolute top-0.5 right-0.5 w-4 h-4 bg-red-500 text-white rounded-full flex items-center justify-center text-[10px]"
                        >
                          &times;
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {refundError && (
                <p className="text-xs text-red-550 font-bold bg-red-50 border border-red-100 p-2.5 rounded-xl">
                  {refundError}
                </p>
              )}
              
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRefundModal(false)}
                  className="w-1/2 btn-secondary py-2.5 font-bold text-xs uppercase"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingRefund}
                  className="w-1/2 btn-primary py-2.5 font-bold text-xs uppercase"
                >
                  {submittingRefund ? 'Submitting...' : 'Submit Request'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
