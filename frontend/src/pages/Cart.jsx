import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import {
  Trash2, ArrowRight, ShoppingBag, Package, Sparkles,
  Plus, Minus, Tag, ChevronRight, Shield, Truck, Clock
} from 'lucide-react';
import { removeFromCart, clearCart, updateQuantity } from '../redux/cartSlice';
import SEO from '../components/SEO';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Quantity Stepper ───────────────────────────── */
const QuantityStepper = ({ qty, onInc, onDec }) => (
  <div className="flex items-center gap-1 rounded-lg overflow-hidden border border-white/10 bg-white/5">
    <button onClick={onDec} disabled={qty <= 1}
      className="w-8 h-8 flex items-center justify-center transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
      aria-label="Decrease quantity">
      <Minus size={13} className="text-white/60" />
    </button>
    <span className="w-7 text-center text-sm font-bold text-white">{qty}</span>
    <button onClick={onInc}
      className="w-8 h-8 flex items-center justify-center transition-colors hover:bg-white/10"
      aria-label="Increase quantity">
      <Plus size={13} className="text-white/60" />
    </button>
  </div>
);

const Cart = () => {
  const cartItems = useSelector(s => s.cart.cartItems);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [promoCode, setPromoCode] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const getQty = item => item.quantity || 1;

  const handleQtyChange = (cartItemId, val) => {
    dispatch(updateQuantity({ cartItemId, quantity: Math.max(1, val) }));
  };

  const subtotal = cartItems.reduce((t, item) => t + item.price * getQty(item), 0);
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const shipping = subtotal > 3000 ? 0 : 250;
  const total = subtotal - discount + shipping;

  const handlePromo = () => {
    if (promoCode.toLowerCase() === 'vocomart10') {
      setPromoApplied(true);
      setPromoError('');
    } else if (promoCode.toLowerCase() === 'freeship') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoApplied(false);
      setPromoError('Invalid promo code. Try VOCOMART10 or FREESHIP');
    }
  };

  const handleCheckout = async () => {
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

      for (const item of cartItems) {
        await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/cart`, {
          productId: item._id,
          qty: getQty(item),
          color: item.selectedColor,
          size: item.selectedSize,
        }, config);
      }

      const { data } = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/orders`, {
        shippingAddress: {
          address: 'Emerson University Road',
          city: 'Multan',
          postalCode: '60000',
          country: 'Pakistan'
        },
        paymentMethod: 'Cash on Delivery',
      }, config);

      if (data) {
        dispatch(clearCart());
        navigate('/profile');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Checkout failed. Please try again.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SEO title="Cart — VocoMart" description="Review your cart and checkout." keywords="cart, checkout" />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-black flex items-center gap-3 text-white">
            <ShoppingBag className="text-cyan-400" size={32} />
            Your Cart
            {cartItems.length > 0 && (
              <span className="badge badge-cyan ml-2">{cartItems.length} items</span>
            )}
          </h1>
          {cartItems.length > 0 && (
            <button
              onClick={() => dispatch(clearCart())}
              className="text-xs text-red-400/60 hover:text-red-400 transition-colors font-medium"
            >
              Clear All
            </button>
          )}
        </motion.div>

        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card p-16 text-center"
          >
            <div className="w-24 h-24 rounded-3xl flex items-center justify-center mx-auto mb-8 bg-cyan-400/10 border border-cyan-400/20">
              <Package size={44} className="text-cyan-400/50" />
            </div>
            <h3 className="text-2xl font-bold mb-3 text-white">Your cart is empty</h3>
            <p className="mb-8 text-sm text-white/30">Add some products to get started with your shopping.</p>
            <Link to="/" className="btn-primary px-8 py-3.5 inline-flex items-center gap-2 text-sm font-bold rounded-xl">
              <Sparkles size={16} /> Start Shopping
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

            {/* ── Cart Items ── */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {cartItems.map((item, i) => (
                  <motion.div
                    key={item.cartItemId}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 30, height: 0, marginBottom: 0, overflow: 'hidden' }}
                    transition={{ delay: i * 0.04 }}
                    className="glass-card p-5 flex items-start gap-5"
                  >
                    {/* Image */}
                    <div className="w-24 h-24 md:w-28 md:h-28 rounded-xl overflow-hidden flex-shrink-0 bg-slate-800/50 border border-white/5">
                      {item.image ? (
                        <img src={item.image} alt={item.name} className="w-full h-full object-cover"
                          onError={e => { e.target.style.display = 'none'; }} />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Package size={32} className="text-white/20" />
                        </div>
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2">
                        <h3 className="text-base md:text-lg font-bold truncate text-white">
                          {item.name}
                        </h3>
                        <motion.button
                          whileTap={{ scale: 0.9 }}
                          onClick={() => dispatch(removeFromCart(item.cartItemId))}
                          className="p-2 rounded-lg transition-colors text-white/20 hover:text-red-400 hover:bg-red-400/10 ml-2"
                          aria-label="Remove item"
                        >
                          <Trash2 size={16} />
                        </motion.button>
                      </div>

                      <p className="text-xs mb-3 text-white/30">
                        {item.category?.name || 'Product'}
                      </p>

                      {/* Variants */}
                      {(item.selectedColor || item.selectedSize) && (
                        <div className="flex gap-2 mb-3 flex-wrap">
                          {item.selectedColor && (
                            <span className="text-[10px] bg-cyan-400/10 text-cyan-400 px-2 py-1 rounded-md border border-cyan-400/20">
                              {item.selectedColor}
                            </span>
                          )}
                          {item.selectedSize && (
                            <span className="text-[10px] bg-purple-400/10 text-purple-400 px-2 py-1 rounded-md border border-purple-400/20">
                              {item.selectedSize}
                            </span>
                          )}
                        </div>
                      )}

                      <div className="flex items-end justify-between">
                        <div>
                          <p className="font-black text-lg grad-text">Rs. {item.price?.toLocaleString()}</p>
                          <p className="text-[11px] text-white/20 line-through">
                            Rs. {Math.round(item.price * 1.2).toLocaleString()}
                          </p>
                        </div>
                        <div className="flex items-center gap-4">
                          <QuantityStepper
                            qty={getQty(item)}
                            onInc={() => handleQtyChange(item.cartItemId, getQty(item) + 1)}
                            onDec={() => handleQtyChange(item.cartItemId, getQty(item) - 1)}
                          />
                          <p className="text-sm font-bold text-white/60">
                            Rs. {(item.price * getQty(item)).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* ── Order Summary ── */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="lg:sticky lg:top-28 h-fit"
            >
              <div className="glass-card p-6">
                <h3 className="text-lg font-bold mb-6 pb-4 flex items-center gap-2 text-white border-b border-white/10">
                  <Sparkles size={16} className="text-cyan-400" />
                  Order Summary
                </h3>

                {/* Promo Code */}
                <div className="mb-6">
                  <label className="text-[10px] font-bold uppercase tracking-wider mb-2 block text-white/30">
                    Promo Code
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                      <input
                        type="text"
                        className="input-dark pl-9 py-2.5 text-sm"
                        placeholder="e.g. VOCOMART10"
                        value={promoCode}
                        onChange={e => setPromoCode(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handlePromo()}
                      />
                    </div>
                    <button onClick={handlePromo} className="btn-ghost px-4 py-2 text-xs font-bold">
                      Apply
                    </button>
                  </div>
                  {promoApplied && (
                    <p className="text-xs mt-2 font-semibold text-green-400 flex items-center gap-1">
                      <Sparkles size={10} /> Discount applied!
                    </p>
                  )}
                  {promoError && (
                    <p className="text-xs mt-2 text-red-400">{promoError}</p>
                  )}
                </div>

                {/* Totals */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm">
                    <span className="text-white/30">Subtotal ({cartItems.length} items)</span>
                    <span className="text-white/60">Rs. {subtotal.toLocaleString()}</span>
                  </div>
                  {promoApplied && (
                    <div className="flex justify-between text-sm">
                      <span className="text-green-400">Discount (10%)</span>
                      <span className="text-green-400">- Rs. {discount.toLocaleString()}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm">
                    <span className="text-white/30">Shipping</span>
                    <span className={shipping === 0 ? 'text-green-400 font-bold' : 'text-white/60'}>
                      {shipping === 0 ? 'FREE' : `Rs. ${shipping}`}
                    </span>
                  </div>
                </div>

                <div className="flex justify-between text-xl font-black py-4 mb-6 border-t border-white/10">
                  <span className="text-white">Total</span>
                  <span className="grad-text">Rs. {total.toLocaleString()}</span>
                </div>

                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCheckout}
                  disabled={isCheckingOut}
                  className="btn-primary w-full py-4 text-base flex items-center justify-center gap-2"
                >
                  {isCheckingOut ? (
                    <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                  ) : (
                    <>Proceed to Checkout <ArrowRight size={18} /></>
                  )}
                </motion.button>

                <div className="mt-4 space-y-2">
                  <div className="flex items-center gap-2 text-[10px] text-white/20">
                    <Shield size={12} className="text-cyan-400" />
                    Secure checkout with SSL encryption
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-white/20">
                    <Truck size={12} className="text-cyan-400" />
                    Free shipping on orders above Rs. 3,000
                  </div>
                </div>

                <Link to="/" className="flex items-center justify-center gap-1.5 mt-6 text-xs text-white/30 hover:text-cyan-400 transition-colors">
                  <ChevronRight size={13} className="rotate-180" /> Continue Shopping
                </Link>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;