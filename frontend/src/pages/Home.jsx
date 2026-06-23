import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ShoppingBag, Star, Sparkles, Zap, ArrowRight, Mic, Eye,
  Search, Heart, Laptop, Shirt, Watch, Home as HomeIcon,
  Footprints, Gem, Tag, Clock, ChevronRight, Package, Truck
} from 'lucide-react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';

/* ─────────────────────────────────────────────────────────
   PRODUCT IMAGE — graceful fallback when src fails
───────────────────────────────────────────────────────── */
const ProductImage = ({ src, alt, category, className }) => {
  const [failed, setFailed] = useState(false);

  const categoryIcon = {
    Electronics: Laptop,
    Fashion: Shirt,
    Accessories: Watch,
    Sneakers: Footprints,
    Jewelry: Gem,
    Home: HomeIcon,
  };

  const Icon = categoryIcon[category] || Package;

  if (!src || failed) {
    return (
      <div className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 ${className}`}>
        <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-purple-500/20 border border-white/10 flex items-center justify-center mb-2">
          <Icon size={28} className="text-cyan-400/60" />
        </div>
        <p className="text-xs text-white/25 font-medium text-center px-3 line-clamp-2">{alt}</p>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
};

/* ─────────────────────────────────────────────────────────
   STARS — static 5-star rating row
───────────────────────────────────────────────────────── */
const StarRating = ({ count = 5, size = 11 }) => (
  <div className="flex items-center gap-0.5">
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={size}
        className={i < count ? 'fill-amber-400 text-amber-400' : 'text-white/10'}
      />
    ))}
  </div>
);

/* ─────────────────────────────────────────────────────────
   SKELETON CARD
───────────────────────────────────────────────────────── */
const SkeletonCard = () => (
  <div className="glass-card overflow-hidden">
    <div className="skeleton" style={{ height: '220px', borderRadius: '0' }} />
    <div className="p-4 space-y-3">
      <div className="skeleton h-3 rounded-lg w-3/4" />
      <div className="skeleton h-3 rounded-lg w-1/2" />
      <div className="flex items-center gap-2">
        <div className="skeleton h-3 rounded-lg w-16" />
        <div className="skeleton h-3 rounded-lg w-12" />
      </div>
      <div className="skeleton h-10 rounded-lg mt-3" />
    </div>
  </div>
);

/* ─────────────────────────────────────────────────────────
   PRODUCT CARD
───────────────────────────────────────────────────────── */
const ProductCard = ({ product, onAddToCart, index }) => {
  const [wishlisted, setWishlisted] = useState(false);

  const rating = product.reviews && product.reviews.length > 0
    ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length
    : 0;
  const numReviews = product.reviews ? product.reviews.length : 0;

  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } } }}
      className="glass-card overflow-hidden flex flex-col group relative"
    >
      {/* Badges */}
      {index < 3 && (
        <span className="badge badge-pink absolute top-3 left-3 z-10">
          <Zap size={9} /> Trending
        </span>
      )}

      {/* Wishlist */}
      <button
        onClick={() => setWishlisted(w => !w)}
        className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 bg-white/90 backdrop-blur-md hover:bg-white shadow-sm"
        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart size={15} className={wishlisted ? 'fill-pink-500 text-pink-500' : 'text-gray-500'} />
      </button>

      {/* Image */}
      <Link to={`/product/${product._id}`} className="relative block zoom-wrapper bg-white/5 flex items-center justify-center p-4" style={{ height: '210px' }}>
        <ProductImage
          src={product.image}
          alt={product.name}
          category={product.category?.name}
          className="w-full h-full object-contain zoom-image drop-shadow-2xl"
        />
        {/* Quick-view overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20 backdrop-blur-[2px]">
          <div className="flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold text-gray-900 bg-white shadow-lg border border-gray-100">
            <Eye size={14} /> Quick View
          </div>
        </div>
      </Link>

      {/* Info */}
      <div className="p-4 flex flex-col flex-grow">
        {/* Name (Title) - bold colored title, minimum 16px */}
        <Link to={`/product/${product._id}`}>
          <h3 className="text-base font-bold line-clamp-2 leading-snug mb-1.5 transition-colors duration-200 text-[#E91E8C] hover:text-[#C2185B]">
            {product.name}
          </h3>
        </Link>

        {/* Category (Subtitle) - below title, readable, minimum 14px */}
        {product.category?.name && (
          <span className="text-sm font-medium text-[#7B5C6E] mb-2 block">
            {product.category.name}
          </span>
        )}

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          {numReviews > 0 ? (
            <>
              <StarRating count={Math.round(rating)} />
              <span className="text-[10px] text-[#7B5C6E]/60">({numReviews})</span>
            </>
          ) : (
            <span className="text-[10px] text-[#7B5C6E]/60">No reviews yet</span>
          )}
        </div>

        {/* Price */}
        <div className="mt-auto flex items-center justify-between pt-3 border-t border-white/10">
          <div>
            <p className="font-black text-lg text-[#E91E8C]">Rs. {product.price?.toLocaleString()}</p>
          </div>
          {product.countInStock > 0 ? (
            <span className="badge badge-green">{product.countInStock} left</span>
          ) : (
            <span className="badge badge-pink">Sold Out</span>
          )}
        </div>

        {/* Add to Cart */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => onAddToCart(product)}
          disabled={product.countInStock <= 0}
          className="btn-primary w-full mt-3 text-sm py-2.5 flex items-center justify-center gap-2"
          style={{ borderRadius: '10px', opacity: product.countInStock > 0 ? 1 : 0.5, cursor: product.countInStock > 0 ? 'pointer' : 'not-allowed' }}
        >
          <ShoppingBag size={15} /> {product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}
        </motion.button>
      </div>
    </motion.div>
  );
};

/* ─────────────────────────────────────────────────────────
   CATEGORY CARD
───────────────────────────────────────────────────────── */
const CATEGORIES = [
  { label: 'Electronics', icon: Laptop, color: '#06b6d4', bg: 'rgba(6,182,212,0.12)', search: 'Electronics' },
  { label: 'Fashion', icon: Shirt, color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', search: 'Fashion' },
  { label: 'Sneakers', icon: Footprints, color: '#ec4899', bg: 'rgba(236,72,153,0.12)', search: 'Sneakers' },
  { label: 'Accessories', icon: Watch, color: '#06ffa5', bg: 'rgba(6,255,165,0.12)', search: 'Accessories' },
  { label: 'Home & Living', icon: HomeIcon, color: '#f59e0b', bg: 'rgba(245,158,11,0.12)', search: 'Home' },
  { label: 'Jewelry', icon: Gem, color: '#f472b6', bg: 'rgba(244,114,182,0.12)', search: 'Jewelry' },
];

/* ─────────────────────────────────────────────────────────
   COUNTDOWN TIMER
───────────────────────────────────────────────────────── */
const useCountdown = (hours = 23, mins = 59, secs = 59) => {
  const [time, setTime] = useState({ h: hours, m: mins, s: secs });
  useEffect(() => {
    const id = setInterval(() => {
      setTime(prev => {
        let { h, m, s } = prev;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) return { h: 23, m: 59, s: 59 };
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
};

const TimeBlock = ({ value, label }) => (
  <div className="flex flex-col items-center">
    <div className="text-2xl font-black font-mono text-cyan-400">
      {String(value).padStart(2, '0')}
    </div>
    <div className="text-[9px] uppercase tracking-widest text-white/30">{label}</div>
  </div>
);

/* ─────────────────────────────────────────────────────────
   HOME PAGE
───────────────────────────────────────────────────────── */
const STARS = Array.from({ length: 80 }, (_, i) => ({
  id: i,
  top: `${Math.random() * 100}%`,
  left: `${Math.random() * 100}%`,
  dur: `${3 + Math.random() * 5}s`,
  delay: `${Math.random() * 5}s`,
  size: Math.random() > 0.9 ? 3 : 2,
}));

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const countdown = useCountdown(5, 59, 59);

  const keyword = searchParams.get('search') || '';
  const filterColor = searchParams.get('color') || '';
  const filterCategory = searchParams.get('category') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  useEffect(() => {
    const fetch = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`);
        setProducts(data);
      } catch { setError(true); }
      finally { setLoading(false); }
    };
    fetch();
  }, []);

  const filteredProducts = products.filter(p => {
    if (keyword && !p.name?.toLowerCase().includes(keyword.toLowerCase()) &&
      !(p.category?.name?.toLowerCase().includes(keyword.toLowerCase()))) return false;
    if (filterCategory && !p.category?.name?.toLowerCase().includes(filterCategory.toLowerCase())) return false;
    if (filterColor && p.colors?.length && !p.colors.some(c => c.toLowerCase() === filterColor.toLowerCase())) return false;
    if (maxPrice && p.price > Number(maxPrice)) return false;
    return true;
  });

  const containerVariants = { hidden: { opacity: 0 }, show: { opacity: 1, transition: { staggerChildren: 0.07 } } };

  // Voice search handler for Hero section
  const startVoiceSearch = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support voice search. Please use Chrome or Edge.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      // Visual feedback - you can add a state for this if needed
    };

    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;

      try {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        const config = userInfo ? { headers: { Authorization: `Bearer ${userInfo.token}` } } : {};
        const { data } = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/ai/command`,
          { command: transcript },
          config
        );

        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(data.reply);
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);

        if (data.action === "NAVIGATE") {
          navigate(data.path);
        } else if (data.action === "SEARCH") {
          const params = new URLSearchParams();
          if (data.query) params.append('search', data.query);
          if (data.filters?.color) params.append('color', data.filters.color);
          if (data.filters?.category) params.append('category', data.filters.category);
          if (data.filters?.maxPrice) params.append('maxPrice', data.filters.maxPrice);
          navigate(`/?${params.toString()}`);
        }
      } catch (error) {
        console.error("AI processing error:", error);
        window.speechSynthesis.speak(new SpeechSynthesisUtterance("Sorry, I couldn't process that command."));
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
    };

    recognition.start();
  };

  /* ── Loading ─── */
  if (loading) return (
    <div className="w-full px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto py-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)}
      </div>
    </div>
  );

  /* ── Error ─── */
  if (error) return (
    <div className="flex flex-col items-center justify-center flex-grow px-4">
      <div className="glass-card p-12 text-center max-w-md">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-red-500/10 border border-red-500/20">
          <Zap size={32} className="text-red-400" />
        </div>
        <h2 className="text-2xl font-bold mb-3 text-white">Connection Lost</h2>
        <p className="text-white/40">Could not connect to the server. Please check your connection and try again.</p>
      </div>
    </div>
  );

  const isSearching = keyword || filterColor || filterCategory || maxPrice;

  return (
    <div className="w-full">
      <SEO title="Home — VocoMart" description="Pakistan's first voice e-commerce." keywords="voice shopping, ecommerce" />

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      {!isSearching && (
        <section className="relative overflow-hidden mb-12" style={{ minHeight: '580px' }}>
          {/* Animated background */}
          <div className="absolute inset-0 bg-gradient-to-br from-[#FFF5F7] via-[#FFF8F0] to-[#FDF0F4]">
            <div className="hero-blob blob-1" />
            <div className="hero-blob blob-2" />
            <div className="hero-blob blob-3" />

            {/* Starfield */}
            {STARS.map(s => (
              <div key={s.id} className="star" style={{
                top: s.top, left: s.left,
                width: s.size, height: s.size,
                '--dur': s.dur, '--delay': s.delay,
              }} />
            ))}

            {/* Grid overlay */}
            <div className="absolute inset-0 bg-grid opacity-20" />

            {/* Bottom fade */}
            <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-[#FFF5F7] to-transparent" />
          </div>

          {/* Content */}
          <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-20 flex flex-col justify-center" style={{ minHeight: '580px' }}>
            <div className="max-w-3xl">
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 bg-[#E91E8C]/10 border border-[#E91E8C]/20 backdrop-blur-sm rounded-full py-2 px-5 mb-8"
              >
                <Sparkles size={14} className="text-[#E91E8C] animate-pulse" />
                <span className="text-xs font-bold text-[#E91E8C] tracking-wider">AI-POWERED VOICE COMMERCE</span>
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15, duration: 0.7 }}
                className="text-6xl md:text-7xl lg:text-8xl font-black leading-[0.9] mb-6 tracking-tight"
              >
                <span className="text-[#2D2D2D]">Just</span>{' '}
                <span className="text-[#E91E8C]">Say</span>{' '}
                <span className="text-[#B07CC6]">It.</span>
                <br />
                <span className="grad-text">We'll Find It.</span>
              </motion.h1>

              {/* Subtext */}
              <motion.p
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
                className="text-lg md:text-xl mb-10 max-w-2xl leading-relaxed text-[#7B5C6E]"
              >
                Experience the future of shopping with{' '}
                <span className="text-[#E91E8C] font-semibold">our AI Voice Assistant</span>.
                Use your voice to search, navigate, and order —
                or type like any normal store.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45, duration: 0.6 }}
                className="flex flex-wrap gap-4"
              >
                <Link to="/?search=" className="btn-primary px-8 py-4 text-sm inline-flex items-center gap-2">
                  Explore Collection <ArrowRight size={18} />
                </Link>
                <button
                  onClick={startVoiceSearch}
                  className="btn-secondary px-8 py-4 text-sm inline-flex items-center gap-2"
                >
                  <Mic size={18} className="text-[#E91E8C]" /> Try Voice Search
                </button>
              </motion.div>

              {/* Stats strip */}
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6, duration: 0.6 }}
                className="flex flex-wrap gap-8 mt-16 pt-8 border-t border-[#F3C5D0]"
              >
                {[
                  { icon: Package, label: 'Products', value: `${products.length}+` },
                  { icon: Zap, label: 'AI Accuracy', value: '98%' },
                  { icon: Mic, label: 'Voice Commands', value: '50+' },
                  { icon: Truck, label: 'Free Shipping', value: 'Always' },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#E91E8C]/15 to-[#C9A7D4]/15 border border-[#E91E8C]/20 flex items-center justify-center">
                      <Icon size={16} className="text-[#E91E8C]" />
                    </div>
                    <div>
                      <div className="text-xl font-black text-[#2D2D2D]">{value}</div>
                      <div className="text-[10px] uppercase tracking-wider text-[#7B5C6E]/60">{label}</div>
                    </div>
                  </div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ══════════════════════════════════════
            CATEGORIES
        ══════════════════════════════════════ */}
        {!isSearching && (
          <section className="mb-12">
            <div className="flex items-end justify-between mb-8">
              <div>
                <h2 className="text-2xl md:text-3xl font-black text-white">
                  Shop by <span className="grad-text">Category</span>
                </h2>
                <p className="text-sm mt-1 text-white/40">Curated collections just for you</p>
              </div>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {CATEGORIES.map(({ label, icon: Icon, color, bg, search }) => (
                <Link
                  key={label}
                  to={`/?search=${search}`}
                  className="glass-card flex flex-col items-center gap-4 py-8 px-4 text-center group"
                >
                  <div className="w-14 h-14 rounded-3xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3"
                    style={{ background: bg, color: color }}>
                    <Icon size={24} />
                  </div>
                  <span className="text-sm font-semibold text-white">{label}</span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════
            FEATURED DEAL BANNER
        ══════════════════════════════════════ */}
        {!isSearching && (
          <section className="mb-12">
            <div
              className="rounded-2xl overflow-hidden relative p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6"
              style={{
                background: 'linear-gradient(135deg, rgba(168,85,247,0.2) 0%, rgba(6,182,212,0.15) 100%)',
                border: '1px solid rgba(168,85,247,0.3)',
              }}
            >
              {/* Decorative blob */}
              <div className="absolute right-0 top-0 w-64 h-64 opacity-20 pointer-events-none"
                style={{ background: 'radial-gradient(circle, #a855f7 0%, transparent 70%)' }} />

              <div className="relative z-10">
                <span className="badge badge-pink mb-3"><Tag size={9} /> Limited Time Deal</span>
                <h3 className="text-2xl md:text-3xl font-black mb-2 text-white">
                  Flash Sale — Up to <span className="grad-text-hero">40% OFF</span>
                </h3>
                <p className="text-sm text-white/40">
                  Shop electronics, fashion & accessories before the offer ends
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-4">
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-cyan-400" />
                  <span className="text-sm font-semibold text-white/60">Ends in</span>
                </div>
                <div className="flex items-center gap-3">
                  <TimeBlock value={countdown.h} label="hrs" />
                  <span className="text-2xl font-black text-purple-400">:</span>
                  <TimeBlock value={countdown.m} label="min" />
                  <span className="text-2xl font-black text-purple-400">:</span>
                  <TimeBlock value={countdown.s} label="sec" />
                </div>
                <Link to="/?search=" className="btn-accent px-6 py-2.5 text-sm flex items-center gap-2">
                  Shop Now <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════
            PRODUCT SECTION
        ══════════════════════════════════════ */}
        <section className="pb-16">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-white">
                {isSearching ? (
                  <>Search Results <span className="grad-text">{keyword || filterCategory || filterColor}</span></>
                ) : (
                  <>Trending <span className="grad-text">Now</span></>
                )}
              </h2>
              <p className="text-sm mt-1 text-white/40">
                {isSearching ? `${filteredProducts.length} results found` : 'Curated picks just for you'}
              </p>
            </div>
            {!isSearching && (
              <Link to="/?search=" className="btn-ghost text-xs px-4 py-2.5 hidden sm:flex items-center gap-1">
                View All <ChevronRight size={14} />
              </Link>
            )}
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            id="tour-product-grid"
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6"
          >
            {filteredProducts.length === 0 ? (
              <div className="col-span-full glass-card p-16 text-center">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-purple-500/10">
                  <Search size={36} className="text-purple-400" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-white">No products found</h3>
                <p className="text-white/40">Try a different search term or browse our categories.</p>
              </div>
            ) : (
              filteredProducts.map((product, i) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  index={i}
                  onAddToCart={p => dispatch(addToCart(p))}
                />
              ))
            )}
          </motion.div>
        </section>

      </div>
    </div>
  );
};



export default Home;