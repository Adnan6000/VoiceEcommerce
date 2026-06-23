import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
  ShoppingBag, Star, Sparkles, Zap, ArrowRight, Mic, Eye,
  Search, Heart, Laptop, Shirt, Watch, Home as HomeIcon,
  Footprints, Gem, Tag, Clock, ChevronRight, Package, Truck, ChevronLeft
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
      <div className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FFF5F7] to-[#FFF8F0] ${className}`}>
        <div className="w-14 h-14 rounded-2xl bg-white border border-[#F3C5D0] flex items-center justify-center mb-2 badge text-[#E91E8C]">
          <Icon size={28} className="text-[#E91E8C]" />
        </div>
        <p className="text-xs text-[#7B5C6E]/60 font-semibold text-center px-3 line-clamp-2">{alt}</p>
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
        className={i < count ? 'fill-amber-400 text-amber-400' : 'text-[#7B5C6E]/20'}
      />
    ))}
  </div>
);

/* ─────────────────────────────────────────────────────────
   SKELETON CARD
 ───────────────────────────────────────────────────────── */
const SkeletonCard = () => (
  <div className="bg-white border border-[#F3C5D0] rounded-[14px] overflow-hidden p-4 shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
    <div className="skeleton" style={{ height: '210px', borderRadius: '8px' }} />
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

  const uniqueColors = product.colors && product.colors.length > 0 
    ? product.colors 
    : product.variants?.map(v => v.color).filter(Boolean) 
      ? [...new Set(product.variants.map(v => v.color).filter(Boolean))] 
      : [];

  return (
    <motion.div
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: 'easeOut' } } }}
      className="bg-white border border-[#F3C5D0] rounded-[14px] p-4 shadow-[0_4px_16px_rgba(233, 30, 99, 0.08)] flex flex-col group relative hover:scale-[1.02] transition-transform"
    >
      {/* Badges */}
      {product.featured && (
        <span className="badge absolute top-3 left-3 z-10 bg-[#E91E8C] text-white text-[10px] font-bold px-2 py-0.5 rounded-[12px]">
          <Zap size={9} className="inline mr-0.5" /> Featured
        </span>
      )}

      {/* Wishlist */}
      <button
        onClick={() => setWishlisted(w => !w)}
        className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 bg-white/95 border border-[#F3C5D0] hover:bg-[#FFF5F7] shadow-sm cursor-pointer"
        aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
      >
        <Heart size={15} className={wishlisted ? 'fill-[#E91E8C] text-[#E91E8C]' : 'text-[#7B5C6E]/60'} />
      </button>

      {/* Image */}
      <Link to={`/product/${product._id}`} className="relative block zoom-wrapper bg-[#FFF5F7]/30 border border-[#F3C5D0]/30 rounded-lg flex items-center justify-center p-3 h-[210px] overflow-hidden">
        <ProductImage
          src={product.image || (product.images && product.images[0])}
          alt={product.name}
          category={product.category?.name}
          className="w-full h-full object-contain zoom-image"
        />
        {/* Quick-view overlay */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[#E91E8C]/10 backdrop-blur-[1px]">
          <div className="flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold text-white bg-[#E91E8C] shadow-lg border border-[#F3C5D0]">
            <Eye size={14} /> Quick View
          </div>
        </div>
      </Link>

      {/* Info */}
      <div className="pt-3 flex flex-col flex-grow">
        {/* Name (Title) - bold colored title, minimum 16px */}
        <Link to={`/product/${product._id}`}>
          <h3 className="text-[16px] font-bold line-clamp-2 leading-snug mb-1 transition-colors duration-200 text-[#E91E8C] hover:text-[#C2185B]">
            {product.name}
          </h3>
        </Link>

        {/* Category (Subtitle) - below title, readable, minimum 14px */}
        {product.category?.name && (
          <span className="text-[14px] font-medium text-[#7B5C6E] mb-1.5 block">
            {product.category.name}
          </span>
        )}

        {/* Colors swatches */}
        {uniqueColors.length > 0 && (
          <div className="flex items-center gap-1.5 mb-2 mt-1">
            {uniqueColors.map((color, idx) => (
              <span 
                key={idx} 
                className="w-3.5 h-3.5 rounded-full border border-[#F3C5D0] shadow-sm block relative group"
                style={{ backgroundColor: color.toLowerCase() }}
                title={color}
              >
                <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-[#2D2D2D] text-white text-[8px] font-bold px-1.5 py-0.5 rounded absolute bottom-[125%] left-1/2 -translate-x-1/2 whitespace-nowrap z-20 pointer-events-none">
                  {color}
                </span>
              </span>
            ))}
          </div>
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

        {/* Price & Stock */}
        <div className="mt-auto flex items-center justify-between pt-2.5 border-t border-[#F3C5D0]/30">
          <div>
            {product.isSale && product.salePrice ? (
              <div className="flex flex-col">
                <span className="text-xs text-[#7B5C6E] line-through">Rs. {product.originalPrice?.toLocaleString()}</span>
                <p className="font-extrabold text-[18px] text-[#E91E8C] leading-none">Rs. {product.salePrice?.toLocaleString()}</p>
              </div>
            ) : (
              <p className="font-extrabold text-[18px] text-[#E91E8C]">Rs. {product.price?.toLocaleString()}</p>
            )}
          </div>
          {product.countInStock > 0 ? (
            <span className="badge px-2 py-0.5 text-[10px] font-semibold text-[#065F46] bg-[#D1FAE5] rounded-[20px]">{product.countInStock} left</span>
          ) : (
            <span className="badge px-2 py-0.5 text-[10px] font-semibold text-[#991B1B] bg-[#FEE2E2] rounded-[20px]">Sold Out</span>
          )}
        </div>

        {/* Add to Cart */}
        <motion.button
          whileTap={{ scale: 0.96 }}
          onClick={() => onAddToCart(product)}
          disabled={product.countInStock <= 0}
          className="btn-primary w-full mt-3 text-sm py-2.5 flex items-center justify-center gap-2 cursor-pointer"
          style={{ borderRadius: '10px', opacity: product.countInStock > 0 ? 1 : 0.5, cursor: product.countInStock > 0 ? 'pointer' : 'not-allowed' }}
        >
          <ShoppingBag size={15} /> {product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}
        </motion.button>
      </div>
    </motion.div>
  );
};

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
    <div className="text-2xl font-black font-mono text-[#E91E8C]">
      {String(value).padStart(2, '0')}
    </div>
    <div className="text-[9px] uppercase tracking-widest text-[#7B5C6E]">{label}</div>
  </div>
);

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
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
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
    const fetchHomeData = async () => {
      try {
        const [prodRes, catRes, banRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`),
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/categories`),
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/marketing/banners`)
        ]);
        setProducts(prodRes.data);
        setCategories(catRes.data);
        setBanners(banRes.data);
      } catch (err) { 
        setError(true); 
      } finally { 
        setLoading(false); 
      }
    };
    fetchHomeData();
  }, []);

  // Autoplay Slider interval
  useEffect(() => {
    if (banners.length === 0) return;
    const interval = setInterval(() => {
      setCurrentSlide(prev => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners]);

  const filteredProducts = products.filter(p => {
    if (keyword && !p.name?.toLowerCase().includes(keyword.toLowerCase()) &&
      !(p.category?.name?.toLowerCase().includes(keyword.toLowerCase()))) return false;
    if (filterCategory && !p.category?.name?.toLowerCase().includes(filterCategory.toLowerCase())) return false;
    
    // Check colors in variants as well as colors array
    const colorList = p.colors && p.colors.length > 0 
      ? p.colors 
      : p.variants?.map(v => v.color).filter(Boolean) || [];
      
    if (filterColor && colorList.length && !colorList.some(c => c.toLowerCase() === filterColor.toLowerCase())) return false;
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
      <div className="bg-white border border-[#F3C5D0] p-12 text-center max-w-md rounded-2xl shadow-xl">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-red-100 border border-red-200">
          <Zap size={32} className="text-[#E91E8C]" />
        </div>
        <h2 className="text-2xl font-bold mb-3 text-[#2D2D2D]">Connection Lost</h2>
        <p className="text-[#7B5C6E] text-sm">Could not connect to the server. Please check your connection and try again.</p>
      </div>
    </div>
  );

  const isSearching = keyword || filterColor || filterCategory || maxPrice;

  return (
    <div className="w-full">
      <SEO title="Home — VocoMart" description="Pakistan's first voice e-commerce." keywords="voice shopping, ecommerce" />

      {/* ══════════════════════════════════════
          HERO BANNER / HERO SLIDER (Autoplaying)
      ══════════════════════════════════════ */}
      {!isSearching && (
        <section className="relative overflow-hidden mb-12" style={{ minHeight: '520px' }}>
          {banners.length > 0 ? (
            /* Dynamic Slider */
            <div className="relative w-full h-[520px] overflow-hidden bg-slate-50 border-b border-[#F3C5D0]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentSlide}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.8 }}
                  className="absolute inset-0 w-full h-full flex flex-col md:flex-row items-center"
                >
                  {/* Image Background or Half-screen banner image */}
                  <div className="absolute inset-0 w-full h-full">
                    <img 
                      src={banners[currentSlide].imageUrl} 
                      alt={banners[currentSlide].title} 
                      className="w-full h-full object-cover opacity-80"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1600'; }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-white via-white/80 to-transparent" />
                  </div>

                  {/* Content Overlay */}
                  <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
                    <div className="max-w-xl text-left space-y-4">
                      <span className="badge bg-[#E91E8C] text-white text-[10px] font-bold px-3 py-1 rounded-[20px] tracking-widest uppercase">
                        Featured Promotion
                      </span>
                      <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-[#2D2D2D] leading-tight">
                        {banners[currentSlide].title}
                      </h1>
                      <p className="text-md md:text-lg text-[#7B5C6E] font-semibold leading-relaxed">
                        {banners[currentSlide].subtitle}
                      </p>
                      <div className="pt-4 flex gap-3">
                        <Link 
                          to={banners[currentSlide].ctaLink || '/?search='} 
                          className="btn-primary px-8 py-3.5 text-sm flex items-center gap-2 shadow-lg"
                        >
                          {banners[currentSlide].ctaText || 'Shop Now'} <ArrowRight size={16} />
                        </Link>
                        <button
                          onClick={startVoiceSearch}
                          className="btn-secondary px-6 py-3.5 text-sm flex items-center gap-2 border border-[#F3C5D0]"
                        >
                          <Mic size={16} className="text-[#E91E8C]" /> Try Voice Search
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* Slider Dots */}
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2">
                {banners.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentSlide(idx)}
                    className={`w-3 h-3 rounded-full cursor-pointer transition-all ${currentSlide === idx ? 'bg-[#E91E8C] w-6' : 'bg-[#7B5C6E]/30'}`}
                  />
                ))}
              </div>
            </div>
          ) : (
            /* Fallback Hero Banner */
            <div className="relative w-full h-[520px] bg-gradient-to-br from-[#FFF5F7] via-[#FFF8F0] to-[#FDF0F4] flex items-center border-b border-[#F3C5D0]">
              <div className="hero-blob blob-1" />
              <div className="hero-blob blob-2" />
              <div className="hero-blob blob-3" />
              <div className="absolute inset-0 bg-grid opacity-20" />
              <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full text-left">
                <div className="max-w-2xl space-y-6">
                  <div className="inline-flex items-center gap-2 bg-[#E91E8C]/10 border border-[#E91E8C]/20 rounded-full py-1.5 px-4">
                    <Sparkles size={14} className="text-[#E91E8C]" />
                    <span className="text-[10px] font-bold text-[#E91E8C] tracking-wider uppercase">AI Voice Shop</span>
                  </div>
                  <h1 className="text-5xl md:text-6xl font-black text-[#2D2D2D] leading-[0.95]">
                    Just <span className="text-[#E91E8C]">Say</span> It.<br />We'll Find It.
                  </h1>
                  <p className="text-md md:text-lg text-[#7B5C6E] leading-relaxed max-w-lg">
                    Experience dynamic multilingual voice commerce. Shop simply by speaking in English or Roman Urdu!
                  </p>
                  <div className="flex gap-3">
                    <Link to="/?search=" className="btn-primary px-8 py-3.5 text-sm flex items-center gap-2">
                      Explore Catalog <ArrowRight size={16} />
                    </Link>
                    <button onClick={startVoiceSearch} className="btn-secondary px-6 py-3.5 text-sm flex items-center gap-2 border border-[#F3C5D0]">
                      <Mic size={16} className="text-[#E91E8C]" /> Voice Search
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* ══════════════════════════════════════
            DYNAMIC CATEGORY STRIP (Scrollable)
        ══════════════════════════════════════ */}
        {!isSearching && categories.length > 0 && (
          <section className="mb-12">
            <div className="mb-6">
              <h2 className="text-2xl md:text-3xl font-black text-[#2D2D2D]">
                Shop by <span className="text-[#E91E8C]">Category</span>
              </h2>
              <p className="text-sm mt-1 text-[#7B5C6E] font-medium">Curated collections just for you</p>
            </div>
            
            {/* Horizontal Scrollable Category Strip */}
            <div className="flex gap-4 overflow-x-auto pb-4 pt-2 whitespace-nowrap scrollbar-thin scrollbar-thumb-[#E91E8C] scrollbar-track-[#FFF5F7]">
              {categories.map((cat) => {
                const initial = cat.name?.charAt(0).toUpperCase() || 'C';
                return (
                  <Link
                    key={cat._id}
                    to={`/?category=${cat.name}`}
                    className="flex flex-col items-center gap-3 p-3 bg-white border border-[#F3C5D0] rounded-[16px] shadow-[0_4px_12px_rgba(233,30,99,0.04)] hover:border-[#E91E8C] transition-all hover:scale-[1.05] min-w-[110px] cursor-pointer group"
                  >
                    {/* Category Image or Initial Fallback */}
                    {cat.image ? (
                      <div className="w-14 h-14 rounded-full overflow-hidden border border-[#F3C5D0] relative flex items-center justify-center">
                        <img 
                          src={cat.image} 
                          alt={cat.name} 
                          className="w-full h-full object-cover" 
                          onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }}
                        />
                        <div 
                          className="w-full h-full bg-[#FFF5F7] flex items-center justify-center text-[#E91E8C] text-xl font-black"
                          style={{ display: 'none' }}
                        >
                          {initial}
                        </div>
                      </div>
                    ) : (
                      <div className="w-14 h-14 rounded-full bg-[#FFF5F7] border border-[#F3C5D0] flex items-center justify-center text-[#E91E8C] text-xl font-black">
                        {initial}
                      </div>
                    )}

                    <span className="text-xs font-extrabold text-[#2D2D2D] whitespace-normal text-center w-24 leading-tight group-hover:text-[#E91E8C] transition-colors">{cat.name}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ══════════════════════════════════════
            FEATURED DEAL BANNER
        ══════════════════════════════════════ */}
        {!isSearching && (
          <section className="mb-12">
            <div
              className="rounded-2xl overflow-hidden relative p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 bg-white border border-[#F3C5D0] shadow-[0_4px_16px_rgba(233,30,99,0.08)]"
            >
              {/* Decorative blob */}
              <div className="absolute right-0 top-0 w-64 h-64 opacity-10 pointer-events-none bg-radial from-[#E91E8C] to-transparent rounded-full" />

              <div className="relative z-10">
                <span className="badge bg-[#E91E8C] text-white text-[10px] font-bold px-2 py-0.5 rounded-[12px] mb-3 inline-block">
                  <Tag size={9} className="inline mr-0.5" /> Limited Time Deal
                </span>
                <h3 className="text-2xl md:text-3xl font-black mb-2 text-[#2D2D2D]">
                  Flash Sale — Up to <span className="text-[#E91E8C]">40% OFF</span>
                </h3>
                <p className="text-sm text-[#7B5C6E] font-semibold">
                  Shop beautiful apparel, accessories & lifestyle selections before the offer ends
                </p>
              </div>

              <div className="relative z-10 flex flex-col items-center gap-3">
                <div className="flex items-center gap-3">
                  <Clock size={16} className="text-[#E91E8C]" />
                  <span className="text-sm font-bold text-[#7B5C6E]">Ends in</span>
                </div>
                <div className="flex items-center gap-3">
                  <TimeBlock value={countdown.h} label="hrs" />
                  <span className="text-2xl font-black text-[#E91E8C]">:</span>
                  <TimeBlock value={countdown.m} label="min" />
                  <span className="text-2xl font-black text-[#E91E8C]">:</span>
                  <TimeBlock value={countdown.s} label="sec" />
                </div>
                <Link to="/?search=" className="btn-accent px-6 py-2.5 text-xs flex items-center gap-2 cursor-pointer font-bold mt-2">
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
          <div className="flex items-end justify-between mb-8 border-b border-[#F3C5D0]/40 pb-4">
            <div>
              <h2 className="text-2xl md:text-3xl font-black text-[#2D2D2D]">
                {isSearching ? (
                  <>Search Results <span className="text-[#E91E8C]">"{keyword || filterCategory || filterColor}"</span></>
                ) : (
                  <>Trending <span className="text-[#E91E8C]">Now</span></>
                )}
              </h2>
              <p className="text-sm mt-1 text-[#7B5C6E] font-semibold">
                {isSearching ? `${filteredProducts.length} items found matching criteria` : 'Curated premium picks for your lifestyle'}
              </p>
            </div>
            {!isSearching && (
              <Link to="/?search=" className="btn-ghost text-xs px-4 py-2.5 hidden sm:flex items-center gap-1 cursor-pointer">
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
              <div className="col-span-full bg-white border border-[#F3C5D0] rounded-[20px] p-16 text-center shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                <div className="w-20 h-20 rounded-2xl flex items-center justify-center mx-auto mb-6 bg-[#FFF5F7] border border-[#F3C5D0]">
                  <Search size={36} className="text-[#E91E8C]" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-[#2D2D2D]">No products found</h3>
                <p className="text-[#7B5C6E] text-sm">Try a different search term, voice search command, or filter categories.</p>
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