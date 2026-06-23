import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2, ArrowRight, ShoppingBag, Package, Sparkles,
  Plus, Minus, Tag, ChevronRight, Shield, Truck, Clock, Check, X, MapPin, CreditCard
} from 'lucide-react';
import { removeFromCart, clearCart, updateQuantity } from '../redux/cartSlice';
import SEO from '../components/SEO';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Quantity Stepper ───────────────────────────── */
const QuantityStepper = ({ qty, onInc, onDec }) => (
  <div className="flex items-center gap-1 rounded-lg overflow-hidden border border-[#F3C5D0] bg-white">
    <button onClick={onDec} disabled={qty <= 1}
      className="w-8 h-8 flex items-center justify-center transition-colors hover:bg-[#FFF5F7] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
      aria-label="Decrease quantity">
      <Minus size={13} className="text-[#7B5C6E]" />
    </button>
    <span className="w-7 text-center text-sm font-bold text-[#2D2D2D]">{qty}</span>
    <button onClick={onInc}
      className="w-8 h-8 flex items-center justify-center transition-colors hover:bg-[#FFF5F7] cursor-pointer"
      aria-label="Increase quantity">
      <Plus size={13} className="text-[#7B5C6E]" />
    </button>
  </div>
);

const Cart = () => {
  const cartItems = useSelector(s => s.cart.cartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Wizard Steps: 0 = Cart, 1 = Shipping, 2 = Review, 3 = Payment, 4 = Success
  const [step, setStep] = useState(0);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [zones, setZones] = useState([]);
  
  // Checkout Form States
  const [shippingAddress, setShippingAddress] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    city: '',
    postalCode: '',
    country: 'Pakistan'
  });
  const [paymentMethod, setPaymentMethod] = useState('Cash on Delivery');
  const [policyAccepted, setPolicyAccepted] = useState(false);
  
  // Promo state
  const [promoCode, setPromoCode] = useState('');
  const [promoDetails, setPromoDetails] = useState(null);
  const [promoError, setPromoError] = useState('');
  
  // Success Order Info
  const [createdOrder, setCreatedOrder] = useState(null);

  const getQty = item => item.quantity || 1;

  const handleQtyChange = (cartItemId, val) => {
    dispatch(updateQuantity({ cartItemId, quantity: Math.max(1, val) }));
  };

  // Calculations
  const subtotal = cartItems.reduce((t, item) => t + item.price * getQty(item), 0);
  const totalWeight = cartItems.reduce((sum, item) => sum + (item.weight || 0.5) * getQty(item), 0);

  // Load Zones & Auth Check
  useEffect(() => {
    const fetchZones = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/delivery/zones`);
        setZones(data);
      } catch (err) {
        console.error('Error fetching delivery zones:', err);
      }
    };
    fetchZones();
  }, []);

  // Determine Shipping Rate by matching City
  const matchedZone = zones.find(z => 
    shippingAddress.city && z.cities.some(c => c.toLowerCase() === shippingAddress.city.trim().toLowerCase())
  );

  let calculatedShipping = subtotal > 3000 ? 0 : 200; // standard fallback
  let estTimeline = '3-5 Days';

  if (shippingAddress.city) {
    if (matchedZone) {
      calculatedShipping = matchedZone.baseRate + Math.max(0, Math.ceil(totalWeight - 1)) * matchedZone.perKgRate;
      estTimeline = `${matchedZone.estimatedDays} Days`;
    } else {
      calculatedShipping = 250; // out-of-zone surcharge flat rate
      estTimeline = '4-6 Days';
    }
  }

  // Waive shipping if free shipping coupon is applied
  const finalShippingPrice = promoDetails?.discountType === 'shipping' ? 0 : calculatedShipping;

  // Coupon Discount
  let discount = 0;
  if (promoDetails) {
    if (promoDetails.discountType === 'percentage') {
      discount = (subtotal * promoDetails.discountValue) / 100;
    } else if (promoDetails.discountType === 'fixed') {
      discount = promoDetails.discountValue;
    }
  }

  const finalTotal = subtotal - discount + finalShippingPrice;

  // Apply Coupon via API
  const handleApplyCoupon = async () => {
    try {
      setPromoError('');
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const config = userInfo?.token ? { headers: { Authorization: `Bearer ${userInfo.token}` } } : {};
      
      const { data } = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/coupons/validate`, {
        code: promoCode,
        orderValue: subtotal
      }, config);

      setPromoDetails(data);
      setPromoError('');
    } catch (err) {
      setPromoDetails(null);
      setPromoError(err.response?.data?.message || 'Invalid promo code');
    }
  };

  const handleCreateOrder = async () => {
    if (step === 2 && !policyAccepted) {
      alert('Please accept the Return & Refund window policy to proceed.');
      return;
    }
    
    try {
      setIsCheckingOut(true);
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      if (!userInfo?.token) {
        navigate('/login');
        return;
      }
      
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      };

      // 1. Sync cart item details to DB cart
      for (const item of cartItems) {
        await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/cart`, {
          productId: item._id,
          qty: getQty(item),
          color: item.selectedColor || '',
          size: item.selectedSize || '',
        }, config);
      }

      // 2. Submit Order Header
      const { data } = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/orders`, {
        shippingAddress: {
          address: shippingAddress.address,
          city: shippingAddress.city,
          postalCode: shippingAddress.postalCode,
          country: shippingAddress.country
        },
        paymentMethod,
        shippingPrice: finalShippingPrice,
        discountAmount: discount,
        couponApplied: promoDetails?.code || undefined
      }, config);

      if (data) {
        setCreatedOrder(data);
        dispatch(clearCart());
        setStep(4); // success step
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Order creation failed. Please check stock levels.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  const handleNextStep = () => {
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    if (!userInfo) {
      navigate('/login?redirect=cart');
      return;
    }

    if (step === 1) {
      const { name, email, phone, address, city, postalCode } = shippingAddress;
      if (!name || !email || !phone || !address || !city || !postalCode) {
        alert('Please fill out all shipping form details.');
        return;
      }
    }
    setStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setStep(prev => Math.max(0, prev - 1));
  };

  return (
    <div className="w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SEO title="Secure Checkout — VocoMart" description="Review cart and complete checkout." keywords="cart, checkout" />

        {/* Steps Breadcrumbs (Only if not success screen) */}
        {step < 4 && (
          <div className="flex justify-center items-center gap-2 md:gap-4 mb-8 text-xs font-bold text-[#7B5C6E] select-none">
            {[
              { id: 0, label: 'Review Cart' },
              { id: 1, label: 'Shipping Info' },
              { id: 2, label: 'Order Review' },
              { id: 3, label: 'Payment Method' }
            ].map((s) => (
              <React.Fragment key={s.id}>
                <div className={`flex items-center gap-1.5 py-1 px-3 rounded-full border transition-all ${step === s.id ? 'bg-[#E91E8C] text-white border-[#E91E8C]' : step > s.id ? 'bg-[#D1FAE5] text-[#065F46] border-[#065F46]/30' : 'bg-white border-[#F3C5D0]'}`}>
                  <span className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] bg-black/5 font-extrabold">{s.id + 1}</span>
                  <span className="hidden sm:inline">{s.label}</span>
                </div>
                {s.id < 3 && <ChevronRight size={14} className="text-[#F3C5D0]" />}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* SUCCESS CHECKOUT STEP */}
        {step === 4 && createdOrder && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white border border-[#F3C5D0] rounded-[24px] p-8 md:p-12 text-center max-w-xl mx-auto shadow-[0_8px_32px_rgba(233,30,99,0.08)]"
          >
            <div className="w-20 h-20 bg-green-100 border border-green-200 rounded-full flex items-center justify-center mx-auto mb-6 text-green-600">
              <Check size={40} />
            </div>
            <h2 className="text-3xl font-black text-[#2D2D2D] mb-2">Order Confirmed!</h2>
            <p className="text-sm text-[#7B5C6E] mb-6 font-semibold">Thank you for shopping at VocoMart. Your invoice reference is registered.</p>

            <div className="bg-[#FFF5F7] border border-[#F3C5D0] rounded-xl p-5 mb-8 text-left space-y-2">
              <p className="text-xs text-[#7B5C6E] font-bold">INVOICE ORDER ID:</p>
              <p className="text-sm font-mono font-extrabold text-[#2D2D2D] border-b border-[#F3C5D0]/40 pb-2">#{createdOrder._id}</p>
              
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div>
                  <span className="block text-[10px] text-[#7B5C6E] uppercase font-bold">Estimated Delivery:</span>
                  <span className="text-xs font-bold text-[#E91E8C]">{estTimeline}</span>
                </div>
                <div>
                  <span className="block text-[10px] text-[#7B5C6E] uppercase font-bold">Grand Total Paid:</span>
                  <span className="text-xs font-bold text-[#2D2D2D]">Rs. {createdOrder.totalPrice?.toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/track" className="btn-primary px-8 py-3 text-sm font-bold flex items-center justify-center gap-1.5 shadow-md">
                Track Order Status <ArrowRight size={16} />
              </Link>
              <Link to="/" className="btn-secondary px-8 py-3 text-sm font-bold border border-[#F3C5D0] flex items-center justify-center">
                Back to Home
              </Link>
            </div>
          </motion.div>
        )}

        {/* CHEKOUT WORKFLOW (STEPS 0, 1, 2, 3) */}
        {step < 4 && (
          <div>
            {cartItems.length === 0 ? (
              <div className="bg-white border border-[#F3C5D0] rounded-[24px] p-16 text-center shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                <Package size={48} className="text-[#7B5C6E]/30 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-[#2D2D2D] mb-1">Your cart is empty</h3>
                <p className="text-sm text-[#7B5C6E] mb-6 font-semibold">Start adding items to complete checkout.</p>
                <Link to="/" className="btn-primary px-6 py-3 text-sm font-bold inline-flex items-center gap-2">
                  Browse Catalog
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                
                {/* Left Panel: Step components */}
                <div className="lg:col-span-2 space-y-6">
                  
                  {/* Step 0: Review Cart Items */}
                  {step === 0 && (
                    <div className="space-y-4">
                      {cartItems.map((item) => (
                        <div key={item.cartItemId} className="bg-white border border-[#F3C5D0] rounded-[14px] p-4 flex items-start gap-4 shadow-[0_4px_16px_rgba(233,30,99,0.02)]">
                          <img 
                            src={item.image || (item.images && item.images[0])} 
                            alt={item.name} 
                            className="w-20 h-20 object-cover rounded-lg border border-[#F3C5D0] flex-shrink-0"
                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=100'; }}
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex justify-between items-start">
                              <h4 className="text-sm font-bold text-[#2D2D2D] truncate">{item.name}</h4>
                              <button 
                                onClick={() => dispatch(removeFromCart(item.cartItemId))}
                                className="text-[#7B5C6E]/60 hover:text-red-500 cursor-pointer p-1"
                              >
                                <Trash2 size={15} />
                              </button>
                            </div>
                            
                            <p className="text-xs text-[#7B5C6E] mt-0.5">{item.category?.name || 'General'}</p>

                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {item.selectedColor && (
                                <span className="text-[10px] bg-[#FFF5F7] border border-[#F3C5D0] text-[#E91E8C] font-semibold px-2 py-0.5 rounded-[12px]">{item.selectedColor}</span>
                              )}
                              {item.selectedSize && (
                                <span className="text-[10px] bg-[#FFF5F7] border border-[#F3C5D0] text-[#E91E8C] font-semibold px-2 py-0.5 rounded-[12px]">{item.selectedSize}</span>
                              )}
                            </div>

                            <div className="flex items-end justify-between mt-3 pt-2 border-t border-[#F3C5D0]/30">
                              <span className="text-sm font-extrabold text-[#E91E8C]">Rs. {item.price?.toLocaleString()}</span>
                              <QuantityStepper
                                qty={getQty(item)}
                                onInc={() => handleQtyChange(item.cartItemId, getQty(item) + 1)}
                                onDec={() => handleQtyChange(item.cartItemId, getQty(item) - 1)}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Step 1: Shipping Information */}
                  {step === 1 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
                      <h3 className="text-lg font-bold text-[#2D2D2D] border-b border-[#F3C5D0]/40 pb-2 flex items-center gap-2">
                        <MapPin size={18} className="text-[#E91E8C]" /> Delivery Address details
                      </h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Receiver Name *</label>
                          <input
                            type="text"
                            required
                            value={shippingAddress.name}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, name: e.target.value })}
                            className="input-dark text-sm"
                            placeholder="e.g. Ayesha Khan"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Phone Number *</label>
                          <input
                            type="text"
                            required
                            value={shippingAddress.phone}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                            className="input-dark text-sm"
                            placeholder="e.g. 0300-1234567"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Email Address *</label>
                        <input
                          type="email"
                          required
                          value={shippingAddress.email}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, email: e.target.value })}
                          className="input-dark text-sm"
                          placeholder="e.g. customer@gmail.com"
                        />
                      </div>

                      <div>
                        <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Street Address *</label>
                        <input
                          type="text"
                          required
                          value={shippingAddress.address}
                          onChange={(e) => setShippingAddress({ ...shippingAddress, address: e.target.value })}
                          className="input-dark text-sm"
                          placeholder="e.g. House 42-B, Street 12, DHA Phase 5"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">City / Town *</label>
                          <input
                            type="text"
                            required
                            value={shippingAddress.city}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                            className="input-dark text-sm"
                            placeholder="e.g. Lahore, Karachi, Islamabad"
                          />
                        </div>
                        <div>
                          <label className="text-[11px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">Postal Code *</label>
                          <input
                            type="text"
                            required
                            value={shippingAddress.postalCode}
                            onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                            className="input-dark text-sm"
                            placeholder="e.g. 54000"
                          />
                        </div>
                      </div>

                      {shippingAddress.city && (
                        <div className="bg-[#FFF5F7] border border-[#F3C5D0] p-4 rounded-xl flex items-center gap-3">
                          <Truck className="text-[#E91E8C]" size={22} />
                          <div>
                            <p className="text-xs text-[#2D2D2D] font-bold">Shipping Zone Verified:</p>
                            <p className="text-[11px] text-[#7B5C6E] mt-0.5">
                              {matchedZone ? `Zone: ${matchedZone.zoneName} | Est: ${matchedZone.estimatedDays} Days` : 'Standard Delivery Zone Match'}
                            </p>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Step 2: Order Review */}
                  {step === 2 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
                      {/* Address summary */}
                      <div className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                        <h3 className="text-lg font-bold text-[#2D2D2D] border-b border-[#F3C5D0]/40 pb-2 mb-3">Delivery Destination</h3>
                        <p className="text-sm font-bold text-[#2D2D2D]">{shippingAddress.name} ({shippingAddress.phone})</p>
                        <p className="text-xs text-[#7B5C6E] mt-1 leading-relaxed">{shippingAddress.address}, {shippingAddress.city}, {shippingAddress.postalCode}</p>
                      </div>

                      {/* Refund notice & Acceptance */}
                      <div className="bg-[#FFF5F7] border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-4">
                        <h3 className="text-lg font-bold text-[#2D2D2D] flex items-center gap-2">
                          <Shield className="text-[#E91E8C]" size={20} /> Customer Protection Guarantee
                        </h3>
                        <p className="text-xs text-[#7B5C6E] leading-relaxed font-semibold">
                          Under VocoMart's standard terms, you are eligible to request a full return & refund within <strong>7 days</strong> of delivery, provided you request via your profile page and upload clear photo proofs. Special category terms may apply.
                        </p>

                        <div className="flex items-start gap-2 pt-2">
                          <input 
                            type="checkbox" 
                            id="policy-accept" 
                            checked={policyAccepted}
                            onChange={(e) => setPolicyAccepted(e.target.checked)}
                            className="w-4 h-4 accent-[#E91E8C] mt-0.5 cursor-pointer"
                          />
                          <label htmlFor="policy-accept" className="text-xs font-bold text-[#2D2D2D] leading-normal select-none cursor-pointer">
                            I accept the terms of sale and understand the 7-day return policy window.
                          </label>
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Step 3: Payment Method */}
                  {step === 3 && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-6">
                      <h3 className="text-lg font-bold text-[#2D2D2D] border-b border-[#F3C5D0]/40 pb-2">Select Payment Method</h3>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* COD Card */}
                        <div 
                          onClick={() => setPaymentMethod('Cash on Delivery')}
                          className={`p-5 rounded-xl border-2 flex items-center gap-4 cursor-pointer transition-all ${paymentMethod === 'Cash on Delivery' ? 'border-[#E91E8C] bg-[#FFF5F7]' : 'border-[#F3C5D0] bg-white hover:border-[#E91E8C]/50'}`}
                        >
                          <Truck className="text-[#E91E8C]" size={24} />
                          <div>
                            <p className="text-sm font-extrabold text-[#2D2D2D]">Cash on Delivery</p>
                            <p className="text-[11px] text-[#7B5C6E] font-medium">Pay courier in cash on delivery</p>
                          </div>
                        </div>

                        {/* Bank Transfer Card */}
                        <div 
                          onClick={() => setPaymentMethod('Bank Transfer')}
                          className={`p-5 rounded-xl border-2 flex items-center gap-4 cursor-pointer transition-all ${paymentMethod === 'Bank Transfer' ? 'border-[#E91E8C] bg-[#FFF5F7]' : 'border-[#F3C5D0] bg-white hover:border-[#E91E8C]/50'}`}
                        >
                          <CreditCard className="text-[#E91E8C]" size={24} />
                          <div>
                            <p className="text-sm font-extrabold text-[#2D2D2D]">Direct Bank Transfer</p>
                            <p className="text-[11px] text-[#7B5C6E] font-medium">Pre-pay directly to bank account</p>
                          </div>
                        </div>
                      </div>

                      {/* Bank Details View */}
                      {paymentMethod === 'Bank Transfer' && (
                        <motion.div 
                          initial={{ opacity: 0, height: 0 }} 
                          animate={{ opacity: 1, height: 'auto' }} 
                          className="bg-[#FFF5F7] border border-[#F3C5D0] rounded-xl p-5 space-y-3"
                        >
                          <h4 className="text-xs font-bold text-[#E91E8C] uppercase tracking-wider">Direct Bank Details:</h4>
                          <p className="text-xs text-[#7B5C6E] font-semibold leading-relaxed">
                            Please transfer the total amount to our bank account below and keep the payment receipt screenshot.
                          </p>
                          <div className="space-y-1.5 text-xs text-[#2D2D2D] font-bold pt-2 border-t border-[#F3C5D0]/60">
                            <p>Bank: <strong className="text-[#E91E8C]">Alfalah Bank Pakistan</strong></p>
                            <p>Account Title: <strong>VocoMart AI E-Commerce</strong></p>
                            <p>Account Number: <strong>1002-3948-2837</strong></p>
                            <p>Branch Code: <strong>0284 (Multan Main Branch)</strong></p>
                          </div>
                        </motion.div>
                      )}
                    </motion.div>
                  )}

                  {/* Back/Next Wizard Controls */}
                  <div className="flex gap-3 pt-4">
                    {step > 0 && (
                      <button 
                        onClick={handlePrevStep}
                        className="btn-secondary px-6 py-3 text-sm font-bold border border-[#F3C5D0] cursor-pointer"
                      >
                        Back
                      </button>
                    )}
                    {step < 3 ? (
                      <button 
                        onClick={handleNextStep}
                        className="btn-primary px-8 py-3 text-sm font-bold flex items-center gap-1.5 ml-auto cursor-pointer"
                      >
                        Next Step <ArrowRight size={16} />
                      </button>
                    ) : (
                      <button 
                        onClick={handleCreateOrder}
                        disabled={isCheckingOut}
                        className="btn-primary px-8 py-3 text-sm font-bold flex items-center justify-center gap-1.5 ml-auto cursor-pointer"
                      >
                        {isCheckingOut ? <Loader2 className="animate-spin text-white" size={16} /> : <><Sparkles size={16} /> Place Order</>}
                      </button>
                    )}
                  </div>

                </div>

                {/* Right Panel: Cost Summaries card */}
                <div className="lg:col-span-1 h-fit lg:sticky lg:top-28">
                  <div className="bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] space-y-6">
                    <h3 className="text-lg font-bold border-b border-[#F3C5D0]/40 pb-3 text-[#2D2D2D] flex items-center gap-2">
                      <Sparkles size={16} className="text-[#E91E8C]" /> Order Totals
                    </h3>

                    {/* Promo input */}
                    {step === 0 && (
                      <div>
                        <label className="text-[10px] font-bold text-[#7B5C6E] uppercase tracking-wider block mb-2">Apply Promo Code</label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={promoCode}
                            onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                            className="input-dark text-xs py-2"
                            placeholder="e.g. VOCOMART10"
                          />
                          <button 
                            onClick={handleApplyCoupon}
                            className="btn-secondary px-3 text-xs font-bold border border-[#F3C5D0] cursor-pointer"
                          >
                            Apply
                          </button>
                        </div>
                        {promoDetails && (
                          <p className="text-[11px] text-green-600 font-bold mt-1.5 flex items-center gap-1">
                            <Check size={12} /> Coupon applied!
                          </p>
                        )}
                        {promoError && (
                          <p className="text-[11px] text-red-600 font-bold mt-1.5">{promoError}</p>
                        )}
                      </div>
                    )}

                    {/* Price list breakdown */}
                    <div className="space-y-2.5 text-xs text-[#7B5C6E] font-medium border-b border-[#F3C5D0]/30 pb-4">
                      <div className="flex justify-between">
                        <span>Items Subtotal:</span>
                        <span className="font-bold text-[#2D2D2D]">Rs. {subtotal.toLocaleString()}</span>
                      </div>
                      
                      {discount > 0 && (
                        <div className="flex justify-between text-green-600">
                          <span>Discount Applied:</span>
                          <span className="font-bold">- Rs. {discount.toLocaleString()}</span>
                        </div>
                      )}

                      <div className="flex justify-between">
                        <span>Shipping dispatch fee:</span>
                        {finalShippingPrice === 0 ? (
                          <span className="font-bold text-green-600">FREE</span>
                        ) : (
                          <span className="font-bold text-[#2D2D2D]">Rs. {finalShippingPrice.toLocaleString()}</span>
                        )}
                      </div>
                      
                      <div className="flex justify-between text-[11px] text-[#7B5C6E]/60">
                        <span>Estimated Delivery:</span>
                        <span>{estTimeline}</span>
                      </div>
                    </div>

                    {/* Final price */}
                    <div className="flex justify-between items-baseline pt-2">
                      <span className="text-base font-extrabold text-[#2D2D2D]">Grand Total:</span>
                      <span className="text-2xl font-black text-[#E91E8C]">Rs. {finalTotal.toLocaleString()}</span>
                    </div>

                    {/* Trust assurances */}
                    <div className="space-y-2 border-t border-[#F3C5D0]/30 pt-4 text-[10px] text-[#7B5C6E] font-semibold">
                      <p className="flex items-center gap-1.5"><Shield size={12} className="text-[#E91E8C]" /> 100% Secure Checkout SSL Encrypted</p>
                      <p className="flex items-center gap-1.5"><Truck size={12} className="text-[#E91E8C]" /> Free shipping on all orders above Rs. 3,000</p>
                    </div>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};

export default Cart;