import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import {
  ShoppingBag, Star, ArrowLeft, ShieldCheck, Truck,
  RotateCcw, Sparkles, Zap, Package, Heart, Share2,
  Minus, Plus, Check, X
} from 'lucide-react';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Star Rating ──────────────────────────────── */
const Stars = ({ n = 5, size = 15 }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: 5 }, (_, i) => (
      <Star key={i} size={size} className={i < n ? 'fill-amber-400 text-amber-400' : 'text-[#7B5C6E]/20'} />
    ))}
  </div>
);

/* ── Image with fallback ──────────────────────── */
const ProductImg = ({ src, alt, className }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex flex-col items-center justify-center bg-[#FFF5F7] border border-[#F3C5D0] ${className}`}>
        <div className="w-20 h-20 rounded-2xl bg-white border border-[#F3C5D0] flex items-center justify-center mb-4 text-[#E91E8C]">
          <Package size={42} className="text-[#E91E8C]" />
        </div>
        <p className="text-xs text-center px-4 line-clamp-2 text-[#7B5C6E]/60 font-semibold">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src} alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
};

/* ── Quantity Selector ────────────────────────── */
const QuantitySelector = ({ qty, onInc, onDec, max }) => (
  <div className="flex items-center gap-1 rounded-xl overflow-hidden border border-[#F3C5D0] bg-white w-fit">
    <button
      onClick={onDec}
      disabled={qty <= 1}
      className="w-10 h-10 flex items-center justify-center transition-colors hover:bg-[#FFF5F7] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
    >
      <Minus size={16} className="text-[#7B5C6E]" />
    </button>
    <span className="w-12 text-center text-sm font-bold text-[#2D2D2D]">{qty}</span>
    <button
      onClick={onInc}
      disabled={qty >= max}
      className="w-10 h-10 flex items-center justify-center transition-colors hover:bg-[#FFF5F7] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
    >
      <Plus size={16} className="text-[#7B5C6E]" />
    </button>
  </div>
);

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState({});
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [activeTab, setActiveTab] = useState('description');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Review states
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  const getConfig = () => {
    return userInfo ? { headers: { Authorization: `Bearer ${userInfo.token}` } } : {};
  };

  const fetchProductAndRelated = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`);
      setProduct(data);
      
      // Auto-select first variant color/size if available
      const colors = data.variants?.map(v => v.color).filter(Boolean) || [];
      const uniqueColors = colors.length > 0 ? [...new Set(colors)] : (data.colors || []);
      const sizes = data.variants?.map(v => v.size).filter(Boolean) || [];
      const uniqueSizes = sizes.length > 0 ? [...new Set(sizes)] : (data.sizes || []);

      if (uniqueColors.length > 0) setSelectedColor(uniqueColors[0]);
      if (uniqueSizes.length > 0) setSelectedSize(uniqueSizes[0]);

      // Fetch related products
      const { data: allProds } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`);
      const related = allProds
        .filter(p => p._id !== id && p.category?._id === data.category?._id)
        .slice(0, 4);
      setRelatedProducts(related);
    } catch (err) { 
      setError(true); 
    } finally { 
      setLoading(false); 
    }
  };

  useEffect(() => {
    fetchProductAndRelated();
    window.scrollTo(0, 0);
    setCurrentImageIndex(0);
  }, [id]);

  useEffect(() => {
    const handleVoiceAction = (e) => {
      const { type, tab } = e.detail || {};
      if (type === 'SELECT_TAB' && tab) {
        setActiveTab(tab);
      } else if (type === 'TOGGLE_WISHLIST') {
        setWishlisted(w => !w);
      } else if (type === 'ADD_TO_CART') {
        handleAddToCart();
      } else if (type === 'BUY_NOW') {
        handleBuyNow();
      }
    };
    window.addEventListener('voice-action', handleVoiceAction);
    return () => window.removeEventListener('voice-action', handleVoiceAction);
  }, [product, selectedColor, selectedSize, quantity]);

  // Extract unique colors/sizes from variants or flat fields
  const colors = product.variants?.map(v => v.color).filter(Boolean) || [];
  const uniqueColors = colors.length > 0 ? [...new Set(colors)] : (product.colors || []);
  const sizes = product.variants?.map(v => v.size).filter(Boolean) || [];
  const uniqueSizes = sizes.length > 0 ? [...new Set(sizes)] : (product.sizes || []);

  // Determine active variant based on selection
  const activeVariant = product.variants?.find(v => 
    (!selectedColor || v.color?.toLowerCase() === selectedColor.toLowerCase()) &&
    (!selectedSize || v.size?.toLowerCase() === selectedSize.toLowerCase())
  );

  // Dynamic pricing & stock level calculation
  const currentPrice = product.price + (activeVariant?.additionalPrice || 0);
  const currentStock = activeVariant ? activeVariant.stock : (product.countInStock || 0);
  const isInStock = currentStock > 0;

  // Images list (main image falls back if images array is empty)
  const productImages = product.images && product.images.length > 0 
    ? product.images 
    : (product.image ? [product.image] : []);

  const handleAddToCart = () => {
    dispatch(addToCart({
      ...product,
      price: currentPrice, // override with variant price
      selectedColor,
      selectedSize,
      quantity
    }));
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 2000);
  };

  const handleBuyNow = () => {
    handleAddToCart();
    navigate('/cart');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) {
      setSubmitError('Please enter a comment');
      return;
    }
    setSubmittingReview(true);
    setSubmitError('');
    setSubmitSuccess(false);

    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      };
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/products/${id}/reviews`,
        { rating: reviewRating, comment: reviewComment },
        config
      );
      setSubmitSuccess(true);
      setReviewComment('');
      setReviewRating(5);
      fetchProductAndRelated();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  /* Loading Skeleton */
  if (loading) return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <div className="skeleton rounded-3xl" style={{ minHeight: '500px' }} />
        <div className="space-y-4 pt-4">
          <div className="skeleton h-5 w-24 rounded" />
          <div className="skeleton h-12 w-4/5 rounded" />
          <div className="skeleton h-4 w-32 rounded" />
          <div className="skeleton h-10 w-40 rounded" />
          <div className="skeleton h-24 rounded-xl" />
          <div className="skeleton h-14 rounded-2xl mt-6" />
        </div>
      </div>
    </div>
  );

  /* Error State */
  if (error) return (
    <div className="flex flex-col items-center justify-center flex-grow px-4 min-h-[60vh]">
      <div className="bg-white border border-[#F3C5D0] p-12 text-center max-w-md rounded-2xl shadow-lg">
        <Zap size={48} className="text-[#E91E8C] mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-3 text-[#2D2D2D]">Product Not Found</h2>
        <p className="text-[#7B5C6E] mb-6">This product may have been removed or does not exist.</p>
        <button onClick={() => navigate(-1)} className="btn-primary px-8 py-3 cursor-pointer">Go Back</button>
      </div>
    </div>
  );

  const numReviews = product.reviews ? product.reviews.length : 0;
  const rating = numReviews > 0 ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / numReviews : 0;

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SEO title={product.name} description={product.description} keywords={`${product.name}, buy online`} />

        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-medium text-[#7B5C6E] hover:text-[#E91E8C] transition-colors group cursor-pointer"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to Products</span>
          </button>
          <span className="text-[#F3C5D0]">/</span>
          <span className="text-sm text-[#7B5C6E]">{product.category?.name || 'Product'}</span>
          <span className="text-[#F3C5D0]">/</span>
          <span className="text-sm text-[#2D2D2D] font-bold truncate max-w-[200px]">{product.name}</span>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">

          {/* ── Image Panel ── */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55 }}
            className="space-y-4"
          >
            {/* Main Image */}
            <div className="bg-white border border-[#F3C5D0] overflow-hidden relative flex items-center justify-center shadow-[0_4px_16px_rgba(233,30,99,0.08)] h-[500px] rounded-[24px]">
              <ProductImg
                src={productImages[currentImageIndex]}
                alt={product.name}
                className="relative z-10 max-h-[460px] max-w-full object-contain p-8 hover:scale-105 transition-transform duration-700"
              />

              {/* Wishlist / Share Buttons */}
              <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
                <button
                  onClick={() => setWishlisted(w => !w)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-white/90 border border-[#F3C5D0] hover:border-[#E91E8C] shadow cursor-pointer"
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart size={16} className={wishlisted ? 'fill-[#E91E8C] text-[#E91E8C]' : 'text-[#7B5C6E]/60'} />
                </button>
              </div>

              {/* Stock Badge */}
              <div className="absolute bottom-4 left-4 z-20">
                <span 
                  className="badge px-3 py-1 text-[11px] font-semibold tracking-normal rounded-[20px]"
                  style={{
                    backgroundColor: isInStock ? '#D1FAE5' : '#FEE2E2',
                    color: isInStock ? '#065F46' : '#991B1B'
                  }}
                >
                  {isInStock ? `In Stock (${currentStock} left)` : 'Sold Out'}
                </span>
              </div>
            </div>

            {/* Thumbnail Gallery */}
            {productImages.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                {productImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImageIndex(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 cursor-pointer ${i === currentImageIndex ? 'border-[#E91E8C]' : 'border-[#F3C5D0] hover:border-[#E91E8C]/50'}`}
                  >
                    <img src={img} alt={`${product.name} ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* ── Info Panel ── */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.55, delay: 0.1 }}
            className="flex flex-col"
          >
            {/* Category & Brand/Supplier */}
            <div className="flex items-center gap-3 mb-4">
              <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-widest text-[#E91E8C]">
                <Sparkles size={13} /> {product.category?.name || 'Exclusive'}
              </span>
              <span className="text-[#F3C5D0]">|</span>
              <span className="text-xs font-bold text-[#7B5C6E] uppercase">
                Brand: <strong className="text-[#2D2D2D]">{product.supplier?.brand_name || product.supplier?.name || product.brand || 'VocoMart Exclusive'}</strong>
              </span>
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-4 leading-tight text-[#2D2D2D]">
              {product.name}
            </h1>

            {/* Rating & Reviews */}
            <div className="flex items-center gap-3 mb-6">
              {numReviews > 0 ? (
                <>
                  <Stars n={Math.round(rating)} />
                  <span className="text-sm text-[#7B5C6E] font-bold">{rating.toFixed(1)}</span>
                  <span className="text-[#F3C5D0]">|</span>
                  <span className="text-sm text-[#7B5C6E] font-medium">{numReviews} {numReviews === 1 ? 'Review' : 'Reviews'}</span>
                </>
              ) : (
                <>
                  <Stars n={0} />
                  <span className="text-sm text-[#7B5C6E]/60">No reviews yet</span>
                </>
              )}
            </div>

            {/* Price Section */}
            <div className="bg-white border border-[#F3C5D0] p-6 mb-6 rounded-[16px] shadow-[0_4px_16px_rgba(233,30,99,0.04)]">
              <div className="flex items-baseline gap-3 mb-1">
                <p className="text-4xl lg:text-5xl font-black text-[#E91E8C]">
                  Rs. {currentPrice.toLocaleString()}
                </p>
                {product.isSale && product.originalPrice && (
                  <>
                    <p className="text-lg line-through text-[#7B5C6E]/40 font-medium">
                      Rs. {product.originalPrice.toLocaleString()}
                    </p>
                    <span className="badge bg-[#FEE2E2] text-[#991B1B] text-xs font-bold px-2 py-0.5 rounded-[12px]">Sale Discount</span>
                  </>
                )}
              </div>
              <p className="text-xs text-[#7B5C6E] font-semibold">Inclusive of all local dispatch taxes</p>
            </div>

            {/* Color Selection */}
            {uniqueColors.length > 0 && (
              <div className="mb-5">
                <label className="text-xs font-bold uppercase tracking-wider text-[#7B5C6E] mb-3 block">
                  Select Color: <span className="text-[#E91E8C] font-extrabold">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {uniqueColors.map(color => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${selectedColor?.toLowerCase() === color?.toLowerCase()
                          ? 'bg-[#E91E8C]/10 border-[#E91E8C] text-[#E91E8C] border-2 shadow-sm'
                          : 'bg-white border border-[#F3C5D0] text-[#7B5C6E] hover:border-[#E91E8C]'
                        }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {uniqueSizes.length > 0 && (
              <div className="mb-6">
                <label className="text-xs font-bold uppercase tracking-wider text-[#7B5C6E] mb-3 block">
                  Select Size: <span className="text-[#E91E8C] font-extrabold">{selectedSize}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {uniqueSizes.map(size => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${selectedSize?.toLowerCase() === size?.toLowerCase()
                          ? 'bg-[#E91E8C]/10 border-[#E91E8C] text-[#E91E8C] border-2 shadow-sm'
                          : 'bg-white border border-[#F3C5D0] text-[#7B5C6E] hover:border-[#E91E8C]'
                        }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="mb-6">
              <label className="text-xs font-bold uppercase tracking-wider text-[#7B5C6E] mb-3 block">
                Quantity
              </label>
              <QuantitySelector
                qty={quantity}
                onInc={() => setQuantity(q => Math.min(q + 1, currentStock))}
                onDec={() => setQuantity(q => Math.max(1, q - 1))}
                max={currentStock}
              />
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 mb-6">
              <motion.button
                whileTap={{ scale: 0.98 }}
                disabled={!isInStock}
                onClick={handleAddToCart}
                className={`w-full py-4 text-base font-extrabold rounded-xl flex items-center justify-center gap-2 transition-all cursor-pointer ${addedFeedback
                    ? 'bg-green-600 text-white shadow-lg'
                    : 'btn-primary'
                  }`}
                style={{ opacity: isInStock ? 1 : 0.5, cursor: isInStock ? 'pointer' : 'not-allowed' }}
              >
                {addedFeedback ? (
                  <><Check size={20} /> Added to Cart!</>
                ) : !isInStock ? (
                  <>Out of Stock</>
                ) : (
                  <><ShoppingBag size={20} /> Add to Cart</>
                )}
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.98 }}
                disabled={!isInStock}
                onClick={handleBuyNow}
                className="w-full btn-secondary py-4 text-base font-extrabold flex items-center justify-center gap-2 cursor-pointer shadow border border-[#F3C5D0]"
                style={{ opacity: isInStock ? 1 : 0.5, cursor: isInStock ? 'pointer' : 'not-allowed' }}
              >
                <Zap size={20} className="text-[#E91E8C]" /> {!isInStock ? 'Out of Stock' : 'Buy Now'}
              </motion.button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, label: 'Fast Delivery', desc: '2-5 Days' },
                { icon: ShieldCheck, label: 'Secure Pay', desc: 'Protected' },
                { icon: RotateCcw, label: 'Easy Returns', desc: '7 Days Policy' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label}
                  className="flex flex-col items-center gap-1.5 rounded-xl py-3 text-center bg-white border border-[#F3C5D0]/60 shadow-[0_4px_12px_rgba(233,30,99,0.02)]"
                >
                  <Icon size={20} className="text-[#E91E8C]" />
                  <span className="text-[10px] font-bold text-[#2D2D2D]">{label}</span>
                  <span className="text-[9px] text-[#7B5C6E]">{desc}</span>
                </div>
              ))}
            </div>

            {/* Product Tabs */}
            <div className="mt-8">
              <div className="flex gap-1 bg-[#FFF5F7] border border-[#F3C5D0] rounded-xl p-1 mb-4">
                {['description', 'specifications', 'reviews'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${activeTab === tab
                        ? 'bg-white text-[#E91E8C] shadow-sm border border-[#F3C5D0]/40'
                        : 'text-[#7B5C6E] hover:text-[#E91E8C]'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="text-[#7B5C6E] text-sm leading-relaxed"
                >
                  {activeTab === 'description' && (
                    <p className="font-medium">{product.description || 'Premium quality product guaranteed to meet your expectations. Shop with confidence at VocoMart.'}</p>
                  )}
                  {activeTab === 'specifications' && (
                    <div className="space-y-2.5">
                      {product.specifications && product.specifications.length > 0 ? (
                        product.specifications.map((spec, idx) => (
                          <div key={idx} className="flex justify-between py-2 border-b border-[#F3C5D0]/40">
                            <span className="font-semibold text-[#7B5C6E]">{spec.key}</span>
                            <span className="font-bold text-[#2D2D2D]">{spec.value}</span>
                          </div>
                        ))
                      ) : (
                        <>
                          <div className="flex justify-between py-2 border-b border-[#F3C5D0]/40">
                            <span className="font-semibold text-[#7B5C6E]">Category</span>
                            <span className="font-bold text-[#2D2D2D]">{product.category?.name || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-[#F3C5D0]/40">
                            <span className="font-semibold text-[#7B5C6E]">Brand</span>
                            <span className="font-bold text-[#2D2D2D]">{product.supplier?.brand_name || product.brand || 'VocoMart'}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-[#F3C5D0]/40">
                            <span className="font-semibold text-[#7B5C6E]">Stock</span>
                            <span className={`font-bold ${isInStock ? 'text-green-600' : 'text-red-600'}`}>
                              {isInStock ? `${currentStock} units available` : 'Out of Stock'}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  {activeTab === 'reviews' && (
                    <div className="space-y-6">
                      {/* Write a Review Section */}
                      <div className="bg-white border border-[#F3C5D0] p-5 rounded-[16px] shadow-sm">
                        <h3 className="text-sm font-bold uppercase tracking-wider text-[#2D2D2D] mb-4">Write a Customer Review</h3>
                        {userInfo ? (
                          <form onSubmit={handleReviewSubmit} className="space-y-4">
                            {submitError && (
                              <div className="text-xs text-red-700 font-semibold bg-red-50 border border-red-200 p-2.5 rounded-lg">
                                {submitError}
                              </div>
                            )}
                            {submitSuccess && (
                              <div className="text-xs text-green-700 font-semibold bg-green-50 border border-green-200 p-2.5 rounded-lg">
                                Review submitted successfully!
                              </div>
                            )}
                            <div>
                              <label className="text-xs font-semibold text-[#7B5C6E] block mb-2">Rating</label>
                              <div className="flex gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    type="button"
                                    key={star}
                                    onClick={() => setReviewRating(star)}
                                    className="p-1 hover:scale-110 transition-transform cursor-pointer"
                                  >
                                    <Star
                                      size={20}
                                      className={star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-[#7B5C6E]/20'}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-[#7B5C6E] block mb-2">Comment</label>
                              <textarea
                                rows="3"
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder="Share your experience with this product..."
                                className="w-full bg-white border border-[#F3C5D0] rounded-xl px-4 py-2.5 text-sm text-[#2D2D2D] focus:outline-none focus:border-[#E91E8C] transition-colors"
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={submittingReview}
                              className="btn-primary py-2.5 px-6 text-xs font-bold uppercase tracking-wider cursor-pointer disabled:opacity-50"
                            >
                              {submittingReview ? 'Submitting...' : 'Submit Review'}
                            </button>
                          </form>
                        ) : (
                          <div className="text-center py-4 bg-[#FFF5F7] border border-[#F3C5D0]/60 rounded-xl">
                            <p className="text-xs text-[#7B5C6E] mb-2 font-medium">Please login to write a review.</p>
                            <Link to="/login" className="text-xs font-bold text-[#E91E8C] hover:underline">
                              Log In
                            </Link>
                          </div>
                        )}
                      </div>

                      {/* Reviews List */}
                      <div className="space-y-4">
                        {product.reviews && product.reviews.length > 0 ? (
                          product.reviews.map((rev, i) => (
                            <div key={i} className="bg-white rounded-xl p-4 border border-[#F3C5D0] shadow-sm">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Stars n={rev.rating || 5} size={12} />
                                  <span className="text-xs font-bold text-[#2D2D2D]">{rev.name}</span>
                                  <span className="text-[10px] bg-[#D1FAE5] text-[#065F46] px-2 py-0.5 rounded-[12px] font-semibold">Buyer</span>
                                </div>
                                <span className="text-[10px] text-[#7B5C6E]/60">
                                  {new Date(rev.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-sm text-[#2D2D2D] font-medium">{rev.comment}</p>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-6">
                            <p className="text-[#7B5C6E]/60 text-sm font-semibold">No reviews yet for this product.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </div>

        {/* ── Related Products Grid ── */}
        {relatedProducts.length > 0 && (
          <div className="mt-16 border-t border-[#F3C5D0]/60 pt-10">
            <h3 className="text-2xl font-black text-[#2D2D2D] mb-6 flex items-center gap-2">
              <Sparkles className="text-[#E91E8C]" size={22} />
              Related <span className="text-[#E91E8C]">Products</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => {
                const colorsList = p.colors && p.colors.length > 0 
                  ? p.colors 
                  : p.variants?.map(v => v.color).filter(Boolean) || [];
                const uniqueColors = colorsList.length > 0 ? [...new Set(colorsList)] : [];

                return (
                  <div key={p._id} className="bg-white border border-[#F3C5D0] rounded-[14px] p-4 shadow-[0_4px_16px_rgba(233,30,99,0.04)] flex flex-col justify-between hover:scale-[1.02] transition-transform">
                    <div>
                      <Link to={`/product/${p._id}`} className="relative block h-40 bg-[#FFF5F7]/30 border border-[#F3C5D0]/30 rounded-lg overflow-hidden flex items-center justify-center p-3 mb-3">
                        <img 
                          src={p.image || (p.images && p.images[0])} 
                          alt={p.name} 
                          className="max-h-full max-w-full object-contain"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=200'; }}
                        />
                      </Link>
                      <Link to={`/product/${p._id}`}>
                        <h4 className="text-sm font-bold text-[#2D2D2D] line-clamp-1 hover:text-[#E91E8C] transition-colors mb-1">{p.name}</h4>
                      </Link>
                      <p className="text-xs text-[#7B5C6E] font-semibold mb-2">{p.category?.name || 'Category'}</p>

                      {uniqueColors.length > 0 && (
                        <div className="flex gap-1 mb-2">
                          {uniqueColors.map((color, idx) => (
                            <span 
                              key={idx} 
                              className="w-3 h-3 rounded-full border border-[#F3C5D0] block" 
                              style={{ backgroundColor: color.toLowerCase() }}
                              title={color}
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-[#F3C5D0]/30 pt-2 mt-auto">
                      <span className="text-sm font-extrabold text-[#E91E8C]">Rs. {p.price?.toLocaleString()}</span>
                      <Link 
                        to={`/product/${p._id}`} 
                        className="text-[11px] font-bold text-[#E91E8C] hover:underline flex items-center gap-0.5"
                      >
                        View <ChevronRight size={12} />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ProductDetails;