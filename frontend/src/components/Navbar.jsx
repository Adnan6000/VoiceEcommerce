import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag, User, Mic, Menu, X, Search, TrendingUp,
  Loader2, Zap, Command, HelpCircle
} from 'lucide-react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resending, setResending] = useState(false);

  const cartItems = useSelector((state) => state.cart.cartItems);
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('userInfo')));

  useEffect(() => {
    setUser(JSON.parse(localStorage.getItem('userInfo')));
  }, [location]);

  useEffect(() => {
    const handleStorageChange = () => {
      setUser(JSON.parse(localStorage.getItem('userInfo')));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  const handleResendVerification = async () => {
    if (!user?.email) return;
    setResending(true);
    try {
      const { data } = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/users/resend-verification`, {
        email: user.email
      });
      alert(data.message || "Verification email sent successfully!");
    } catch (error) {
      console.error("Resend Verification Error:", error);
      alert(error.response?.data?.message || "Failed to send verification email. Please try again later.");
    } finally {
      setResending(false);
    }
  };

  const popularSearches = [
    "Laptops", "Cotton Shirts", "Wireless Headphones",
    "Men's Shoes", "Smart Watches", "Sunglasses",
    "Backpacks", "Fitness Trackers", "Bluetooth Speakers",
    "Winter Jackets"
  ];

  const filteredSuggestions = popularSearches.filter(item =>
    item.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setShowSuggestions(false);
    setIsMenuOpen(false);
  }, [location.search, location.pathname]);

  const handleTextSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      setIsMenuOpen(false);
      navigate(`/?search=${searchQuery}`);
    }
  };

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
      setIsListening(true);
      window.speechSynthesis.cancel();
    };

    recognition.onresult = async (event) => {
      const transcript = event.results[0][0].transcript;
      setSearchQuery(transcript);
      setIsListening(false);
      setIsMenuOpen(false);
      setIsThinking(true);

      try {
        const config = user ? { headers: { Authorization: `Bearer ${user.token}` } } : {};
        const { data } = await axios.post(
          `${import.meta.env.VITE_BACKEND_URL}/api/ai/command`,
          { command: transcript },
          config
        );

        setIsThinking(false);
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(data.reply);
        utterance.rate = 1.05;
        window.speechSynthesis.speak(utterance);

        if (data.action === "NAVIGATE") {
          navigate(data.path);
        } else if (data.action === "SEARCH") {
          if (data.query) setSearchQuery(data.query);
          const params = new URLSearchParams();
          if (data.query) params.append('search', data.query);
          if (data.filters?.color) params.append('color', data.filters.color);
          if (data.filters?.category) params.append('category', data.filters.category);
          if (data.filters?.maxPrice) params.append('maxPrice', data.filters.maxPrice);
          navigate(`/?${params.toString()}`);
        } else if (data.action === "LOGOUT") {
          localStorage.removeItem('userInfo');
          setTimeout(() => { window.location.href = '/login'; }, 2000);
        } else if (data.action === "CLEAR_CART") {
          localStorage.removeItem('cartItems');
          setTimeout(() => { window.location.reload(); }, 1500);
        }
      } catch (error) {
        console.error("AI processing error:", error);
        setIsThinking(false);
        window.speechSynthesis.speak(new SpeechSynthesisUtterance("My neural network is currently offline."));
      }
    };

    recognition.onerror = (event) => {
      console.error("Speech recognition error", event.error);
      setIsListening(false);
      setIsThinking(false);
    };

    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  return (
    <nav
      className="fixed top-0 left-0 right-0 z-50 transition-all duration-500"
      style={{
        backdropFilter: scrolled ? 'blur(24px) saturate(180%)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(24px) saturate(180%)' : 'none',
        background: scrolled ? 'rgba(253, 240, 244, 0.85)' : 'transparent',
        borderBottom: scrolled ? '1px solid #F3C5D0' : '1px solid transparent',
      }}
    >
      {/* Top Announcement Bar */}
      <div className="bg-gradient-to-r from-[#C9A7D4]/30 via-[#E91E8C]/15 to-[#C9A7D4]/30 text-[#7B5C6E] text-xs py-2.5 text-center hidden md:flex items-center justify-center gap-3 font-medium backdrop-blur-sm">
        <Zap size={12} className="text-[#E91E8C]" />
        <span className="font-bold tracking-wide">AI VOICE ASSISTANT</span>
        <span className="text-[#7B5C6E]/30">•</span>
        <span className="text-[#7B5C6E]">
          Try: <span className="text-[#E91E8C] font-bold">"Show me red sneakers under 3000"</span>
        </span>
        <span className="text-[#7B5C6E]/30">•</span>
        <span className="text-[#7B5C6E]">Free Shipping Nationwide</span>
      </div>

      {/* Email Verification Banner */}
      {user && !user.isVerified && !['/login', '/register', '/forgot-password', '/passwordreset', '/verify-email'].some(path => location.pathname.startsWith(path)) && (
        <div className="bg-gradient-to-r from-[#B07CC6]/20 via-[#E91E8C]/15 to-[#B07CC6]/20 text-[#2D2D2D] text-xs py-2 px-4 border-b border-[#F3C5D0] flex items-center justify-between gap-4 backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#E91E8C] animate-pulse" />
            <span className="text-[#7B5C6E]">
              Please verify your email address to enable all account features.
            </span>
          </div>
          <button 
            onClick={handleResendVerification}
            disabled={resending}
            className="bg-[#E91E8C]/20 hover:bg-[#E91E8C]/30 text-[#E91E8C] font-bold px-3 py-1 rounded-md border border-[#E91E8C]/20 transition-all hover:scale-105 active:scale-95 disabled:opacity-50 text-[10px] uppercase tracking-wider cursor-pointer"
          >
            {resending ? 'Sending...' : 'Resend Link'}
          </button>
        </div>
      )}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* FIX 3: Proper flex alignment with consistent gaps */}
        <div className="flex items-center justify-between h-20 gap-6">

          {/* BRAND LOGO */}
          <Link to="/" className="flex-shrink-0 flex items-center gap-3 group" aria-label="VocoMart Home">
            <motion.div
              whileHover={{ rotate: 360, scale: 1.1 }}
              transition={{ duration: 0.6, type: 'spring' }}
              className="relative"
            >
              <div className="absolute inset-0 rounded-xl blur-lg opacity-70 group-hover:opacity-100 transition-opacity bg-gradient-to-r from-[#E91E8C] to-[#C9A7D4]" />
              <div className="relative bg-gradient-to-br from-[#E91E8C] to-[#C2185B] text-white p-2.5 rounded-xl shadow-lg">
                <ShoppingBag size={22} strokeWidth={2.5} />
              </div>
            </motion.div>
            <div className="flex flex-col leading-none">
              <span className="text-xl font-black tracking-tight bg-gradient-to-r from-[#E91E8C] to-[#B07CC6] bg-clip-text text-transparent">
                VocoMart
              </span>
              <span className="text-[9px] font-bold tracking-[0.2em] uppercase text-[#E91E8C]">
                Voice Commerce
              </span>
            </div>
          </Link>

          {/* Centered Search Bar with proper flex */}
          <div className="hidden md:flex flex-1 max-w-2xl relative mx-auto">
            <form onSubmit={handleTextSearch} className="relative w-full group">
              <div className="absolute inset-0 bg-gradient-to-r from-[#E91E8C]/20 to-[#C9A7D4]/20 rounded-xl blur-xl opacity-0 group-focus-within:opacity-100 transition-opacity duration-500" />
              <input
                type="text"
                id="tour-search-input"
                placeholder="Search products or use voice commands..."
                className="relative w-full pl-5 pr-28 py-3.5 rounded-xl bg-[#FFFFFF] border border-[#F3C5D0] text-[#2D2D2D] placeholder-[#7B5C6E]/60 focus:border-[#E91E8C] focus:bg-[#FFFFFF] focus:outline-none transition-all duration-300 font-medium"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              />

              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex gap-1.5">
                <motion.button
                  type="button"
                  id="tour-voice-btn"
                  onClick={startVoiceSearch}
                  whileTap={{ scale: 0.9 }}
                  className={`relative p-2.5 rounded-lg transition-all duration-300 ${isListening ? 'bg-red-500 text-white shadow-lg shadow-red-500/40 voice-active' :
                      isThinking ? 'bg-amber-400 text-white' :
                        'bg-[#FFF5F7] text-[#7B5C6E] hover:bg-[#E91E8C]/15 hover:text-[#E91E8C]'
                    }`}
                  title="Voice Search"
                >
                  {isThinking ? <Loader2 size={18} className="animate-spin" /> : <Mic size={18} />}
                </motion.button>

                <button
                  type="submit"
                  id="tour-search-btn"
                  className="bg-gradient-to-r from-[#E91E8C] to-[#C2185B] text-white p-2.5 rounded-lg hover:shadow-lg hover:shadow-[#E91E8C]/30 transition-all duration-300"
                  title="Search"
                >
                  <Search size={18} />
                </button>
              </div>
            </form>

            {/* Search Suggestions Dropdown */}
            <AnimatePresence>
              {showSuggestions && searchQuery.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  className="absolute top-full left-0 right-0 mt-2 glass rounded-xl shadow-2xl shadow-black/50 z-50 overflow-hidden"
                >
                  {filteredSuggestions.length > 0 ? (
                    filteredSuggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        onClick={() => {
                          setSearchQuery(suggestion);
                          setShowSuggestions(false);
                          navigate(`/?search=${suggestion}`);
                        }}
                        className="px-5 py-3.5 hover:bg-white/5 cursor-pointer flex items-center gap-3 text-white/80 border-b border-white/5 transition-colors"
                      >
                        <TrendingUp size={14} className="text-cyan-400" />
                        <span className="font-medium text-sm">{suggestion}</span>
                      </div>
                    ))
                  ) : (
                    <div className="px-5 py-4 text-white/30 text-sm italic">
                      Press Enter to search catalog...
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Icons with consistent gap-4 spacing */}
          <div className="hidden md:flex items-center gap-4 flex-shrink-0">
            {/* Help / Tour Button */}
            <button
              onClick={() => {
                localStorage.removeItem('vocomart_tour_done');
                window.location.reload();
              }}
              className="group flex flex-col items-center px-2 py-1.5 rounded-lg hover:bg-white/5 transition-all"
              title="Start Guided Tour"
            >
              <motion.div whileHover={{ y: -2 }}>
                <HelpCircle size={20} className="text-white/30 group-hover:text-cyan-400 transition-colors" />
              </motion.div>
              <span className="text-[10px] font-bold mt-1 text-white/20 group-hover:text-cyan-400 transition-colors">Tour</span>
            </button>

            {/* Admin Button */}
            {user?.isAdmin && (
              <Link to="/admin" className="group flex flex-col items-center px-2 py-1.5 rounded-lg hover:bg-white/5 transition-all">
                <motion.div whileHover={{ y: -2 }}>
                  <Command size={20} className="text-amber-400" />
                </motion.div>
                <span className="text-[10px] font-bold mt-1 text-white/40 group-hover:text-amber-400 transition-colors">Admin</span>
              </Link>
            )}

            {/* Account */}
            <Link
              to={user ? "/profile" : "/login"}
              id="tour-account-btn"
              className="group flex flex-col items-center px-2 py-1.5 rounded-lg hover:bg-white/5 transition-all"
            >
              <motion.div whileHover={{ y: -2 }}>
                <User size={20} className="text-white/50 group-hover:text-purple-400 transition-colors" />
              </motion.div>
              <span className="text-[10px] font-bold mt-1 text-white/40 group-hover:text-purple-400 transition-colors">Account</span>
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              id="tour-cart-btn"
              className="relative group flex flex-col items-center px-2 py-1.5 rounded-lg hover:bg-white/5 transition-all"
            >
              <motion.div whileHover={{ y: -2 }}>
                <ShoppingBag size={20} className="text-white/50 group-hover:text-cyan-400 transition-colors" />
              </motion.div>
              {cartItems.length > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className="absolute top-0 right-0 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center shadow-lg shadow-pink-500/30"
                >
                  {cartItems.length}
                </motion.span>
              )}
              <span className="text-[10px] font-bold mt-1 text-white/40 group-hover:text-cyan-400 transition-colors">Cart</span>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <div className="md:hidden flex items-center gap-4">
            <Link to="/cart" className="relative">
              <ShoppingBag size={24} className="text-white/70" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1.5 -right-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white text-[10px] font-black h-5 w-5 rounded-full flex items-center justify-center">
                  {cartItems.length}
                </span>
              )}
            </Link>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="text-white/70 p-2 hover:bg-white/5 rounded-lg transition-colors"
            >
              {isMenuOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass border-t border-white/5 overflow-hidden"
          >
            <div className="px-4 pt-5 pb-3">
              <form onSubmit={handleTextSearch} className="relative">
                <input
                  type="text"
                  placeholder="Search or ask AI..."
                  className="w-full pl-4 pr-14 py-3.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:border-cyan-500/50 focus:outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <button
                  type="button"
                  onClick={startVoiceSearch}
                  className={`absolute right-2 top-2 p-2 rounded-lg transition-all ${isListening ? 'bg-red-500 text-white voice-active' :
                      isThinking ? 'bg-amber-400 text-white' :
                        'bg-gradient-to-r from-cyan-500 to-purple-600 text-white shadow-md'
                    }`}
                >
                  {isThinking ? <Loader2 size={18} className="animate-spin" /> : <Mic size={18} />}
                </button>
              </form>
            </div>

            <div className="px-4 pb-6 space-y-1">
              <Link
                to={user ? "/profile" : "/login"}
                className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-white/70 font-medium transition-colors"
              >
                <User size={20} className="text-purple-400" /> My Account
              </Link>

              {user?.isAdmin && (
                <Link
                  to="/admin"
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-white/70 font-medium transition-colors"
                >
                  <Command size={20} className="text-amber-400" /> Admin Dashboard
                </Link>
              )}

              <div className="border-t border-white/5 my-3"></div>

              <p className="px-3 text-[10px] font-black text-white/20 uppercase tracking-wider mb-2">
                Categories
              </p>

              {[
                { name: 'Fashion', icon: '👕', path: '/?search=Fashion' },
                { name: 'Electronics', icon: '💻', path: '/?search=Electronics' },
                { name: 'Home & Living', icon: '🏠', path: '/?search=Home' },
                { name: 'Beauty', icon: '💄', path: '/?search=Beauty' },
              ].map(cat => (
                <Link
                  key={cat.name}
                  to={cat.path}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 text-white/50 hover:text-cyan-400 transition-colors"
                >
                  <span className="text-lg">{cat.icon}</span>
                  <span className="text-sm font-medium">{cat.name}</span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;