import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import {
  ShoppingBag, Star, ArrowLeft, ShieldCheck, Truck,
  RotateCcw, Sparkles, Zap, Package, Heart, Share2,
  Minus, Plus, Check
} from 'lucide-react';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';

/* ── Star Rating ──────────────────────────────── */
const Stars = ({ n = 5, size = 15 }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: 5 }, (_, i) => (
      <Star key={i} size={size} className={i < n ? 'fill-amber-400 text-amber-400' : 'text-white/10'} />
    ))}
  </div>
);

/* ── Image with fallback ──────────────────────── */
const ProductImg = ({ src, alt, className }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className={`flex flex-col items-center justify-center ${className}`}
        style={{ background: 'linear-gradient(135deg, #1e293b, #0f172a)' }}>
        <div className="w-24 h-24 rounded-3xl flex items-center justify-center mb-4"
          style={{ background: 'rgba(168,85,247,0.15)', border: '1px solid rgba(168,85,247,0.25)' }}>
          <Package size={48} className="text-purple-400/60" />
        </div>
        <p className="text-sm text-center px-4 line-clamp-2 text-white/30">{alt}</p>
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
  <div className="flex items-center gap-1 rounded-xl overflow-hidden border border-white/10 bg-white/5">
    <button
      onClick={onDec}
      disabled={qty <= 1}
      className="w-10 h-10 flex items-center justify-center transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
    >
      <Minus size={16} className="text-white/60" />
    </button>
    <span className="w-12 text-center text-sm font-bold text-white">{qty}</span>
    <button
      onClick={onInc}
      disabled={qty >= max}
      className="w-10 h-10 flex items-center justify-center transition-colors hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed"
    >
      <Plus size={16} className="text-white/60" />
    </button>
  </div>
);

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState({});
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

  const fetchProduct = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`);
      setProduct(data);
      if (data.colors?.length && !selectedColor) setSelectedColor(data.colors[0]);
      if (data.sizes?.length && !selectedSize) setSelectedSize(data.sizes[0]);
    } catch { setError(true); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchProduct();
    window.scrollTo(0, 0);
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

  const handleAddToCart = () => {
    dispatch(addToCart({
      ...product,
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
      // Refresh details to show new review
      fetchProduct();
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
      <div className="glass-card p-12 text-center max-w-md">
        <Zap size={48} className="text-red-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-3 text-white">Product Not Found</h2>
        <p className="text-white/40 mb-6">This product may have been removed or does not exist.</p>
        <button onClick={() => navigate(-1)} className="btn-primary px-8 py-3">Go Back</button>
      </div>
    </div>
  );

  const isInStock = product.countInStock === undefined || product.countInStock === null || product.countInStock > 0;
  const stockCount = product.countInStock ?? 10;
  const discount = 0;
  const originalPrice = product.price;

  const numReviews = product.reviews ? product.reviews.length : 0;
  const rating = numReviews > 0
    ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / numReviews
    : 0;

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SEO title={product.name} description={product.description} keywords={`${product.name}, buy online`} />

        {/* Breadcrumb & Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="flex items-center gap-4 mb-8"
        >
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-sm font-medium text-white/40 hover:text-white transition-colors group"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span>Back to Products</span>
          </button>
          <span className="text-white/10">/</span>
          <span className="text-sm text-white/20">{product.category?.name || 'Product'}</span>
          <span className="text-white/10">/</span>
          <span className="text-sm text-white/40 truncate max-w-[200px]">{product.name}</span>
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
            <div className="glass-card overflow-hidden relative flex items-center justify-center bg-gradient-to-br from-slate-800/50 to-slate-900/50"
              style={{ minHeight: '500px', borderRadius: '24px' }}>

              {/* Glow accent */}
              <div className="absolute inset-0 pointer-events-none"
                style={{ background: 'radial-gradient(circle at 60% 40%, rgba(168,85,247,0.15) 0%, transparent 65%)' }} />

              <ProductImg
                src={product.image}
                alt={product.name}
                className="relative z-10 max-h-[460px] max-w-full object-contain p-8 hover:scale-105 transition-transform duration-700 drop-shadow-2xl"
              />

              {/* Wishlist / Share Buttons */}
              <div className="absolute top-4 right-4 flex flex-col gap-2 z-20">
                <button
                  onClick={() => setWishlisted(w => !w)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-black/50 backdrop-blur-md border border-white/10 hover:border-pink-500/50"
                  aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                >
                  <Heart size={16} className={wishlisted ? 'fill-pink-500 text-pink-500' : 'text-white/40'} />
                </button>
                <button
                  className="w-10 h-10 rounded-xl flex items-center justify-center transition-all bg-black/50 backdrop-blur-md border border-white/10 hover:border-cyan-500/50 hover:text-cyan-400"
                  aria-label="Share product"
                >
                  <Share2 size={15} className="text-white/40" />
                </button>
              </div>

              {/* Stock Badge */}
              <div className="absolute bottom-4 left-4 z-20">
                {isInStock ? (
                  <span className="badge badge-green">
                    <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                    In Stock ({stockCount})
                  </span>
                ) : (
                  <span className="badge badge-pink">Out of Stock</span>
                )}
              </div>

              {/* Discount Badge */}
              {discount > 0 && (
                <div className="absolute top-4 left-4 z-20">
                  <span className="badge badge-pink">-{discount}% OFF</span>
                </div>
              )}
            </div>

            {/* Thumbnail Gallery (if multiple images) */}
            {product.images?.length > 1 && (
              <div className="flex gap-3 overflow-x-auto pb-2">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrentImageIndex(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all flex-shrink-0 ${i === currentImageIndex ? 'border-cyan-400' : 'border-white/10 hover:border-white/30'
                      }`}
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
            {/* Category & Brand */}
            <div className="flex items-center gap-3 mb-4">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-cyan-400">
                <Sparkles size={13} /> {product.category?.name || 'VocoMart Exclusive'}
              </span>
              {product.brand && (
                <>
                  <span className="text-white/10">|</span>
                  <span className="text-xs font-semibold text-white/30">{product.brand}</span>
                </>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black mb-4 leading-tight text-white">
              {product.name}
            </h1>

            {/* Rating & Reviews */}
            <div className="flex items-center gap-3 mb-6">
              {numReviews > 0 ? (
                <>
                  <Stars n={Math.round(rating)} />
                  <span className="text-sm text-white/40">{rating.toFixed(1)}</span>
                  <span className="text-white/10">|</span>
                  <span className="text-sm text-white/30">{numReviews} {numReviews === 1 ? 'Review' : 'Reviews'}</span>
                </>
              ) : (
                <>
                  <Stars n={0} />
                  <span className="text-sm text-white/30">No reviews yet</span>
                </>
              )}
            </div>

            {/* Price Section */}
            <div className="glass-card p-6 mb-6" style={{ borderRadius: '16px' }}>
              <div className="flex items-baseline gap-3 mb-2">
                <p className="text-4xl lg:text-5xl font-black grad-text">
                  Rs. {product.price?.toLocaleString()}
                </p>
                {discount > 0 && (
                  <>
                    <p className="text-lg line-through text-white/20">
                      Rs. {originalPrice?.toLocaleString()}
                    </p>
                    <span className="badge badge-pink text-xs">Save {discount}%</span>
                  </>
                )}
              </div>
              <p className="text-xs text-white/30">Inclusive of all taxes</p>
            </div>

            {/* Color Selection */}
            {product.colors?.length > 0 && (
              <div className="mb-5">
                <label className="text-xs font-bold uppercase tracking-wider text-white/30 mb-3 block">
                  Color: <span className="text-white">{selectedColor}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <button
                      type="button"
                      key={color}
                      onClick={() => setSelectedColor(color)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${selectedColor?.trim().toLowerCase() === color?.trim().toLowerCase()
                          ? 'bg-cyan-400/10 border-cyan-400 text-cyan-400 border'
                          : 'bg-white/5 border border-white/10 text-white/50 hover:border-white/30'
                        }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Size Selection */}
            {product.sizes?.length > 0 && (
              <div className="mb-6">
                <label className="text-xs font-bold uppercase tracking-wider text-white/30 mb-3 block">
                  Size: <span className="text-white">{selectedSize}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button
                      type="button"
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-200 ${selectedSize?.trim().toLowerCase() === size?.trim().toLowerCase()
                          ? 'bg-purple-400/10 border-purple-400 text-purple-400 border'
                          : 'bg-white/5 border border-white/10 text-white/50 hover:border-white/30'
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
              <label className="text-xs font-bold uppercase tracking-wider text-white/30 mb-3 block">
                Quantity
              </label>
              <QuantitySelector
                qty={quantity}
                onInc={() => setQuantity(q => Math.min(q + 1, stockCount))}
                onDec={() => setQuantity(q => Math.max(1, q - 1))}
                max={stockCount}
              />
            </div>

            {/* Action Buttons */}
            <div className="space-y-3 mb-6">
              <motion.button
                whileTap={{ scale: 0.98 }}
                disabled={!isInStock}
                onClick={handleAddToCart}
                className={`w-full py-4 text-base font-bold rounded-xl flex items-center justify-center gap-2 transition-all ${addedFeedback
                    ? 'bg-green-500 text-white'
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
                className="w-full btn-accent py-4 text-base font-bold flex items-center justify-center gap-2"
                style={{ opacity: isInStock ? 1 : 0.5, cursor: isInStock ? 'pointer' : 'not-allowed' }}
              >
                <Zap size={20} /> {!isInStock ? 'Out of Stock' : 'Buy Now'}
              </motion.button>
            </div>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-3">
              {[
                { icon: Truck, label: 'Fast Delivery', desc: '2-5 Days' },
                { icon: ShieldCheck, label: 'Secure Payment', desc: '100% Protected' },
                { icon: RotateCcw, label: 'Easy Returns', desc: '7 Days Policy' },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label}
                  className="flex flex-col items-center gap-2 rounded-xl py-4 text-center bg-white/5 border border-white/10 hover:border-cyan-500/20 transition-colors"
                >
                  <Icon size={22} className="text-cyan-400" />
                  <span className="text-[10px] font-bold text-white/40">{label}</span>
                  <span className="text-[9px] text-white/20">{desc}</span>
                </div>
              ))}
            </div>

            {/* Product Tabs */}
            <div className="mt-8">
              <div className="flex gap-1 bg-white/5 rounded-xl p-1 mb-4">
                {['description', 'specifications', 'reviews'].map(tab => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${activeTab === tab
                        ? 'bg-cyan-400/20 text-cyan-400'
                        : 'text-white/30 hover:text-white/60'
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
                  className="text-white/40 text-sm leading-relaxed"
                >
                  {activeTab === 'description' && (
                    <p>{product.description || 'Premium quality product guaranteed to meet your expectations. Shop with confidence at VocoMart.'}</p>
                  )}
                  {activeTab === 'specifications' && (
                    <div className="space-y-3">
                      {product.specifications && product.specifications.length > 0 ? (
                        product.specifications.map((spec, idx) => (
                          <div key={idx} className="flex justify-between py-2 border-b border-white/10">
                            <span className="text-white/30">{spec.key}</span>
                            <span className="text-white/60">{spec.value}</span>
                          </div>
                        ))
                      ) : (
                        <>
                          <div className="flex justify-between py-2 border-b border-white/10">
                            <span className="text-white/30">Category</span>
                            <span className="text-white/60">{product.category?.name || 'N/A'}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-white/10">
                            <span className="text-white/30">Brand</span>
                            <span className="text-white/60">{product.brand || 'VocoMart'}</span>
                          </div>
                          <div className="flex justify-between py-2 border-b border-white/10">
                            <span className="text-white/30">Stock</span>
                            <span className={isInStock ? 'text-green-400' : 'text-red-400'}>
                              {isInStock ? `${stockCount} units` : 'Out of Stock'}
                            </span>
                          </div>
                        </>
                      )}
                    </div>
                  )}
                  {activeTab === 'reviews' && (
                    <div className="space-y-6">
                      {/* Write a Review Section */}
                      <div className="glass-card p-5 border border-white/10 bg-white/5" style={{ borderRadius: '16px' }}>
                        <h3 className="text-sm font-bold uppercase tracking-wider text-white mb-4">Write a Customer Review</h3>
                        {userInfo ? (
                          <form onSubmit={handleReviewSubmit} className="space-y-4">
                            {submitError && (
                              <div className="text-xs text-red-400 font-semibold bg-red-400/10 border border-red-400/20 p-2.5 rounded-lg">
                                {submitError}
                              </div>
                            )}
                            {submitSuccess && (
                              <div className="text-xs text-green-400 font-semibold bg-green-400/10 border border-green-400/20 p-2.5 rounded-lg">
                                Review submitted successfully!
                              </div>
                            )}
                            <div>
                              <label className="text-xs font-semibold text-white/40 block mb-2">Rating</label>
                              <div className="flex gap-1.5">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    type="button"
                                    key={star}
                                    onClick={() => setReviewRating(star)}
                                    className="p-1 hover:scale-110 transition-transform"
                                  >
                                    <Star
                                      size={20}
                                      className={star <= reviewRating ? 'fill-amber-400 text-amber-400' : 'text-white/20'}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-white/40 block mb-2">Comment</label>
                              <textarea
                                rows="3"
                                value={reviewComment}
                                onChange={(e) => setReviewComment(e.target.value)}
                                placeholder="Share your experience with this product..."
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-400/50 transition-colors"
                              />
                            </div>
                            <button
                              type="submit"
                              disabled={submittingReview}
                              className="btn-primary py-2.5 px-6 text-xs font-bold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              {submittingReview ? 'Submitting...' : 'Submit Review'}
                            </button>
                          </form>
                        ) : (
                          <div className="text-center py-4 bg-white/5 border border-white/5 rounded-xl">
                            <p className="text-xs text-white/40 mb-2">Please login to write a review.</p>
                            <Link to="/login" className="text-xs font-bold text-cyan-400 hover:underline">
                              Log In
                            </Link>
                          </div>
                        )}
                      </div>

                      {/* Reviews List */}
                      <div className="space-y-4">
                        {product.reviews && product.reviews.length > 0 ? (
                          product.reviews.map((rev, i) => (
                            <div key={i} className="bg-white/5 rounded-xl p-4 border border-white/5">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Stars n={rev.rating || 5} size={12} />
                                  <span className="text-xs font-bold text-white/70">{rev.name}</span>
                                  <span className="text-[10px] text-white/30">Verified Buyer</span>
                                </div>
                                <span className="text-[10px] text-white/20">
                                  {new Date(rev.createdAt).toLocaleDateString()}
                                </span>
                              </div>
                              <p className="text-sm text-white/50">{rev.comment}</p>
                            </div>
                          ))
                        ) : (
                          <div className="text-center py-6">
                            <p className="text-white/40 text-sm">No reviews yet for this product.</p>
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
      </div>
    </div>
  );
};

export default ProductDetails;