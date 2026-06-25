import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ShoppingBag, User, Mic, Menu, X, Search, Heart,
  Loader2, Zap, Command, HelpCircle, ChevronDown, TrendingUp
} from 'lucide-react';
import { useSelector } from 'react-redux';
import axios from 'axios';
import { useCartDrawer } from '../context/CartDrawerContext';

// ==========================================
// STYLED COMPONENTS FOR NAVBAR
// ==========================================

const HeaderWrapper = styled.header`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  transition: all 0.3s ease;
`;

const AnnouncementBar = styled.div`
  background-color: #1A1A2E;
  color: #FFFFFF;
  font-size: 12px;
  padding: 8px 16px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 500;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const HighlightText = styled.span`
  color: #F85606;
  font-weight: 700;
`;

const VerificationBar = styled.div`
  background-color: #FFF5F0;
  border-bottom: 1px solid #FFE4D6;
  padding: 8px 24px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
  color: #1A1A2E;
  gap: 16px;
`;

const VerifyButton = styled.button`
  background-color: #F85606;
  color: #FFFFFF;
  font-weight: 750;
  padding: 4px 12px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  transition: background-color 0.2s ease;
  
  &:hover:not(:disabled) {
    background-color: #d94200;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

const NavMain = styled.div`
  background: rgba(255, 255, 255, 0.85);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid rgba(26, 26, 46, 0.1);
  padding: 12px 24px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  height: 72px;
  box-sizing: border-box;

  @media (max-width: 768px) {
    padding: 12px 16px;
    gap: 12px;
  }
`;

const BrandLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  flex-shrink: 0;
`;

const BrandIconContainer = styled.div`
  position: relative;
  width: 44px;
  height: 44px;
  border-radius: 8px;
  overflow: hidden;
  border: 1px solid rgba(26, 26, 46, 0.15);
`;

const LogoImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: cover;
`;

const BrandTextWrapper = styled.div`
  display: flex;
  flex-col: column;
  flex-direction: column;
  line-height: 1.1;
`;

const BrandTitle = styled.span`
  font-size: 18px;
  font-weight: 900;
  color: #1A1A2E;
  letter-spacing: -0.5px;
  
  span {
    color: #F85606;
  }
`;

const BrandSubtitle = styled.span`
  font-size: 8px;
  font-weight: 800;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #F85606;
`;

const SearchContainer = styled.div`
  flex-grow: 1;
  max-width: 600px;
  position: relative;

  @media (max-width: 768px) {
    display: none;
  }
`;

const SearchForm = styled.form`
  display: flex;
  background-color: #F8F9FA;
  border: 1px solid rgba(26, 26, 46, 0.15);
  border-radius: 8px;
  overflow: hidden;
  transition: all 0.3s ease;
  
  &:focus-within {
    border-color: #F85606;
    background-color: #FFFFFF;
    box-shadow: 0 0 0 3px rgba(248, 86, 6, 0.15);
  }
`;

const SearchInput = styled.input`
  flex-grow: 1;
  border: none;
  background: transparent;
  padding: 10px 16px;
  font-size: 14px;
  color: #1A1A2E;
  outline: none;
  font-family: inherit;
  
  &::placeholder {
    color: #8A8A8A;
  }
`;

const SearchFormButtons = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  padding-right: 4px;
`;

const VoiceSearchButton = styled.button`
  background: transparent;
  border: none;
  color: #1A1A2E;
  padding: 8px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: rgba(248, 86, 6, 0.1);
    color: #F85606;
  }

  &.listening {
    background-color: #FF3B3B;
    color: #FFFFFF !important;
    animation: pulse 1.5s infinite;
  }

  &.thinking {
    background-color: #FFD700;
    color: #1A1A2E;
  }

  @keyframes pulse {
    0% { transform: scale(1); }
    50% { transform: scale(1.08); }
    100% { transform: scale(1); }
  }
`;

const SubmitSearchButton = styled.button`
  background-color: #F85606;
  border: none;
  color: #FFFFFF;
  padding: 8px 14px;
  border-radius: 6px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #d94200;
  }
`;

const SuggestionDropdown = styled.div`
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  background: #FFFFFF;
  border: 1px solid rgba(26, 26, 46, 0.1);
  border-radius: 8px;
  margin-top: 8px;
  box-shadow: 0 10px 25px rgba(26, 26, 46, 0.15);
  overflow: hidden;
  z-index: 110;
`;

const TrendingTitle = styled.div`
  padding: 12px 16px 8px;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #8A8A8A;
  letter-spacing: 0.5px;
`;

const ChipsContainer = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 16px 16px;
`;

const Chip = styled.button`
  background-color: #F8F9FA;
  border: 1px solid rgba(26, 26, 46, 0.08);
  border-radius: 16px;
  padding: 6px 12px;
  font-size: 12px;
  font-weight: 500;
  color: #1A1A2E;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: rgba(248, 86, 6, 0.05);
    border-color: rgba(248, 86, 6, 0.3);
    color: #F85606;
  }
`;

const IconsGroup = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  flex-shrink: 0;

  @media (max-width: 768px) {
    gap: 8px;
  }
`;

const IconLink = styled(Link)`
  color: #1A1A2E;
  text-decoration: none;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #F8F9FA;
  }
`;

const IconButton = styled.button`
  background: transparent;
  border: none;
  color: #1A1A2E;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #F8F9FA;
  }
`;

const CartBadgeCircle = styled(motion.span)`
  position: absolute;
  top: 2px;
  right: 2px;
  background-color: #F85606;
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 800;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 5px rgba(248, 86, 6, 0.4);
`;

const UserAvatar = styled.div`
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: #1A1A2E;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
  overflow: hidden;
  border: 1.5px solid #F8F9FA;
`;

const HamburgerButton = styled.button`
  display: none;
  background: transparent;
  border: none;
  color: #1A1A2E;
  cursor: pointer;
  padding: 4px;
  
  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

// ==========================================
// CATEGORY STRIP & MEGA MENU STYLES
// ==========================================

const CategoryStripWrapper = styled.div`
  background: #FFFFFF;
  border-bottom: 1px solid rgba(26, 26, 46, 0.08);
  padding: 0 24px;
  display: flex;
  align-items: center;
  height: 44px;
  position: relative;
  
  @media (max-width: 768px) {
    display: none;
  }
`;

const CategoriesList = styled.div`
  display: flex;
  align-items: center;
  gap: 20px;
  height: 100%;
  width: 100%;
  overflow-x: auto;
  scrollbar-width: none; /* Firefox */
  
  &::-webkit-scrollbar {
    display: none; /* Chrome/Safari */
  }
`;

const MegaTrigger = styled.div`
  display: flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
  font-size: 13px;
  color: #1A1A2E;
  cursor: pointer;
  height: 100%;
  padding-right: 16px;
  border-right: 1px solid rgba(26, 26, 46, 0.1);
  transition: color 0.2s ease;
  
  &:hover {
    color: #F85606;
  }
`;

const CategoryItem = styled.button`
  background: transparent;
  border: none;
  font-size: 13px;
  font-weight: 550;
  color: ${props => props.active ? '#F85606' : '#1A1A2E'};
  cursor: pointer;
  height: 100%;
  padding: 0 4px;
  position: relative;
  white-space: nowrap;
  transition: color 0.2s ease;
  
  &:hover {
    color: #F85606;
  }

  &::after {
    content: '';
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    height: 3px;
    background-color: #F85606;
    transform: scaleX(${props => props.active ? 1 : 0});
    transition: transform 0.25s ease;
  }
`;

// Mega Dropdown Card
const MegaDropdown = styled(motion.div)`
  position: absolute;
  top: 100%;
  left: 24px;
  right: 24px;
  background-color: #FFFFFF;
  border: 1px solid rgba(26, 26, 46, 0.08);
  border-top: none;
  border-radius: 0 0 12px 12px;
  box-shadow: 0 15px 30px rgba(26, 26, 46, 0.15);
  padding: 24px 32px;
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 24px;
  z-index: 90;
`;

const MegaColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const MegaColTitle = styled.h4`
  font-size: 14px;
  font-weight: 800;
  color: #1A1A2E;
  margin: 0;
  border-bottom: 2px solid rgba(248, 86, 6, 0.15);
  padding-bottom: 6px;
  text-transform: uppercase;
  letter-spacing: 0.5px;
`;

const MegaLinkList = styled.ul`
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const MegaSubLink = styled(Link)`
  font-size: 13px;
  color: #4A4A5A;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s ease;
  
  &:hover {
    color: #F85606;
    padding-left: 4px;
  }
`;

// ==========================================
// MOBILE DRAWER STYLES
// ==========================================

const MobileDrawerBackdrop = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(26, 26, 46, 0.5);
  backdrop-filter: blur(4px);
  z-index: 150;
`;

const MobileDrawerPanel = styled(motion.div)`
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  width: 280px;
  background-color: #FFFFFF;
  z-index: 160;
  box-shadow: 10px 0 25px rgba(26, 26, 46, 0.15);
  display: flex;
  flex-direction: column;
`;

const DrawerHeader = styled.div`
  padding: 16px 20px;
  border-bottom: 1px solid rgba(26, 26, 46, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const DrawerBody = styled.div`
  flex-grow: 1;
  overflow-y: auto;
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

const DrawerNavGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const DrawerGroupTitle = styled.h4`
  font-size: 11px;
  font-weight: 700;
  color: #8A8A8A;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  margin: 0 0 4px;
`;

const DrawerLink = styled(Link)`
  font-size: 14px;
  font-weight: 600;
  color: #1A1A2E;
  text-decoration: none;
  padding: 8px 12px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  &:hover {
    background-color: #F8F9FA;
    color: #F85606;
  }
`;

const DrawerCategoryButton = styled.button`
  background: transparent;
  border: none;
  font-family: inherit;
  font-size: 14px;
  font-weight: 600;
  color: ${props => props.active ? '#F85606' : '#1A1A2E'};
  text-align: left;
  padding: 8px 12px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  cursor: pointer;
  
  &:hover {
    background-color: #F8F9FA;
    color: #F85606;
  }
`;

const MobileSearchContainer = styled.div`
  padding: 12px 16px;
  background-color: #FFFFFF;
  border-bottom: 1px solid rgba(26, 26, 46, 0.05);
  display: none;
  
  @media (max-width: 768px) {
    display: block;
  }
`;

// ==========================================
// REACT NAVBAR COMPONENT
// ==========================================

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resending, setResending] = useState(false);
  const [showMegaMenu, setShowMegaMenu] = useState(false);
  const [activeCategory, setActiveCategory] = useState("All");
  const [categories, setCategories] = useState([
    { name: 'Fashion', slug: 'fashion', subcategories: ["Shirts", "T-Shirts", "Hoodies", "Sneakers"] },
    { name: 'Electronics', slug: 'electronics', subcategories: ["Laptops", "Headphones", "Smart Watches", "Speakers"] },
    { name: 'Home & Living', slug: 'home-living', subcategories: ["Smart Bulbs", "Lighting", "Organization", "Decor"] },
    { name: 'Accessories', slug: 'accessories', subcategories: ["Backpacks", "Sunglasses", "Belts", "Watches"] },
    { name: 'Beauty', slug: 'beauty', subcategories: [] },
    { name: 'Sports', slug: 'sports', subcategories: [] }
  ]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/categories`);
        if (data && Array.isArray(data) && data.length > 0) {
          setCategories(data);
        }
      } catch (err) {
        console.error("API error fetching categories for Navbar:", err);
      }
    };
    fetchCategories();
  }, []);

  const cartItems = useSelector((state) => state.cart.cartItems);
  const totalCartCount = cartItems.reduce((acc, curr) => acc + (curr.quantity || 1), 0);
  const navigate = useNavigate();
  const location = useLocation();
  const { setIsCartOpen } = useCartDrawer();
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

  // Sync category state with URL parameter
  useEffect(() => {
    const catParam = new URLSearchParams(location.search).get('category');
    setActiveCategory(catParam || "All");
  }, [location.search]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menus on page transitions
  useEffect(() => {
    setShowSuggestions(false);
    setIsMenuOpen(false);
    setShowMegaMenu(false);
  }, [location.search, location.pathname]);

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

  const handleTextSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setShowSuggestions(false);
      setIsMenuOpen(false);
      navigate(`/?search=${searchQuery}`);
    }
  };

  const handleCategoryClick = (category) => {
    setActiveCategory(category);
    setIsMenuOpen(false);
    if (category === "All") {
      navigate('/');
    } else {
      navigate(`/?category=${category}`);
    }
  };

  const handleTrendingChipClick = (term) => {
    setSearchQuery(term);
    setShowSuggestions(false);
    navigate(`/?search=${term}`);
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

  const trendingTerms = ["Headphones", "Sneakers", "Watches", "Bags"];

  const megaMenuData = {};
  categories.forEach(cat => {
    if (cat.subcategories && cat.subcategories.length > 0) {
      const displayTitle = cat.name === "Home & Living" ? "Home" : cat.name;
      megaMenuData[displayTitle] = cat.subcategories;
    }
  });

  return (
    <HeaderWrapper scrolled={scrolled}>
      {/* Top Announcement Bar */}
      <AnnouncementBar>
        <Zap size={12} className="text-yellow-400" style={{ fill: '#FFD700', stroke: '#FFD700' }} />
        <span>AI VOICE COMMERCE ACTIVE</span>
        <span>•</span>
        <span>Say commands like <HighlightText>"show headphones under 3000"</HighlightText> or <HighlightText>"checkout"</HighlightText></span>
        <span>•</span>
        <span>Free Shipping on orders above Rs. 2,000</span>
      </AnnouncementBar>

      {/* Email Verification Banner */}
      {user && !user.isVerified && !['/login', '/register', '/forgot-password', '/passwordreset', '/verify-email'].some(path => location.pathname.startsWith(path)) && (
        <VerificationBar>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
            <span style={{ display: 'block', width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#F85606' }} />
            <span>Please verify your email address to enable all premium features.</span>
          </div>
          <VerifyButton onClick={handleResendVerification} disabled={resending}>
            {resending ? 'Sending...' : 'Resend Link'}
          </VerifyButton>
        </VerificationBar>
      )}

      {/* Main Navbar */}
      <NavMain>
        {/* HAMBURGER FOR MOBILE */}
        <HamburgerButton onClick={() => setIsMenuOpen(true)}>
          <Menu size={24} />
        </HamburgerButton>

        {/* LOGO */}
        <BrandLink to="/">
          <BrandIconContainer>
            <div style={{ position: 'absolute', inset: 0, backgroundColor: '#F85606', opacity: '0.1', blur: '4px' }} />
            <LogoImage src="/logo.png" alt="VocoMart Logo" onError={(e) => { e.target.src = 'https://picsum.photos/44/44?random=logo'; }} />
          </BrandIconContainer>
          <BrandTextWrapper>
            <BrandTitle>Voco<span>Mart</span></BrandTitle>
            <BrandSubtitle>Premium Store</BrandSubtitle>
          </BrandTextWrapper>
        </BrandLink>

        {/* SEARCH BAR CENTER */}
        <SearchContainer>
          <SearchForm onSubmit={handleTextSearch}>
            <SearchInput
              type="text"
              placeholder="Search products or use voice assistant..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
            />
            <SearchFormButtons>
              <VoiceSearchButton
                type="button"
                onClick={startVoiceSearch}
                className={`${isListening ? 'listening' : ''} ${isThinking ? 'thinking' : ''}`}
                title="Voice Search"
              >
                {isThinking ? <Loader2 size={16} className="animate-spin" /> : <Mic size={16} />}
              </VoiceSearchButton>
              <SubmitSearchButton type="submit" title="Search">
                <Search size={16} />
              </SubmitSearchButton>
            </SearchFormButtons>
          </SearchForm>

          {/* Autocomplete Trending Dropdown */}
          <AnimatePresence>
            {showSuggestions && (
              <SuggestionDropdown
                as={motion.div}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.15 }}
              >
                <TrendingTitle>Trending Searches</TrendingTitle>
                <ChipsContainer>
                  {trendingTerms.map((term) => (
                    <Chip key={term} type="button" onClick={() => handleTrendingChipClick(term)}>
                      <TrendingUp size={12} style={{ color: '#F85606' }} />
                      <span>{term}</span>
                    </Chip>
                  ))}
                </ChipsContainer>
              </SuggestionDropdown>
            )}
          </AnimatePresence>
        </SearchContainer>

        {/* ICONS RIGHT */}
        <IconsGroup>
          {/* Support / Guided Tour */}
          <IconButton
            onClick={() => {
              localStorage.removeItem('vocomart_tour_done');
              window.location.reload();
            }}
            title="Start Guided Tour"
          >
            <HelpCircle size={20} />
          </IconButton>

          {/* Admin panel link */}
          {user?.isAdmin && (
            <IconLink to="/admin" title="Admin Panel" style={{ color: '#F85606' }}>
              <Command size={20} />
            </IconLink>
          )}

          {/* Wishlist Link */}
          <IconLink to="/profile?tab=wishlist" title="Wishlist">
            <Heart size={20} />
          </IconLink>

          {/* Cart Bag Icon with badge */}
          <IconButton onClick={() => setIsCartOpen(true)} title="Shopping Cart">
            <ShoppingBag size={20} />
            <AnimatePresence>
              {totalCartCount > 0 && (
                <CartBadgeCircle
                  key={totalCartCount}
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  whileHover={{ scale: 1.15 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 15 }}
                >
                  {totalCartCount}
                </CartBadgeCircle>
              )}
            </AnimatePresence>
          </IconButton>

          {/* User Account / Login */}
          <IconLink to={user ? "/profile" : "/login"} title="My Account">
            {user ? (
              <UserAvatar>
                {user.name?.charAt(0).toUpperCase()}
              </UserAvatar>
            ) : (
              <User size={20} />
            )}
          </IconLink>
        </IconsGroup>
      </NavMain>

      {/* MOBILE ONLY SEARCH BAR */}
      <MobileSearchContainer>
        <SearchForm onSubmit={handleTextSearch}>
          <SearchInput
            type="text"
            placeholder="Search products or use voice..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <SearchFormButtons>
            <VoiceSearchButton
              type="button"
              onClick={startVoiceSearch}
              className={`${isListening ? 'listening' : ''} ${isThinking ? 'thinking' : ''}`}
            >
              {isThinking ? <Loader2 size={16} className="animate-spin" /> : <Mic size={16} />}
            </VoiceSearchButton>
            <SubmitSearchButton type="submit">
              <Search size={16} />
            </SubmitSearchButton>
          </SearchFormButtons>
        </SearchForm>
      </MobileSearchContainer>

      {/* Categories Horizontal Strip (Desktop) */}
      <CategoryStripWrapper
        onMouseEnter={() => setShowMegaMenu(true)}
        onMouseLeave={() => setShowMegaMenu(false)}
      >
        <CategoriesList>
          {/* Mega menu trigger */}
          <MegaTrigger>
            <span>All Categories</span>
            <ChevronDown size={14} style={{ color: '#F85606' }} />
          </MegaTrigger>

          {/* Category links */}
          {["All", ...categories.map(c => c.name)].map((cat) => (
            <CategoryItem
              key={cat}
              active={activeCategory === cat}
              onClick={() => handleCategoryClick(cat)}
            >
              {cat}
            </CategoryItem>
          ))}
        </CategoriesList>

        {/* Mega Menu Dropdown */}
        <AnimatePresence>
          {showMegaMenu && (
            <MegaDropdown
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 15 }}
              transition={{ duration: 0.2 }}
            >
              {Object.keys(megaMenuData).map((colTitle) => (
                <MegaColumn key={colTitle}>
                  <MegaColTitle>{colTitle}</MegaColTitle>
                  <MegaLinkList>
                    {megaMenuData[colTitle].map((subLink) => (
                      <MegaSubLink
                        key={subLink}
                        to={`/?search=${subLink}`}
                        onClick={() => setShowMegaMenu(false)}
                      >
                        {subLink}
                      </MegaSubLink>
                    ))}
                  </MegaLinkList>
                </MegaColumn>
              ))}
            </MegaDropdown>
          )}
        </AnimatePresence>
      </CategoryStripWrapper>

      {/* MOBILE NAVIGATION SIDE DRAWER */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            <MobileDrawerBackdrop
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
            />
            <MobileDrawerPanel
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'tween', duration: 0.3 }}
            >
              <DrawerHeader>
                <BrandLink to="/" onClick={() => setIsMenuOpen(false)}>
                  <BrandTitle>Voco<span>Mart</span></BrandTitle>
                </BrandLink>
                <IconButton onClick={() => setIsMenuOpen(false)}>
                  <X size={20} />
                </IconButton>
              </DrawerHeader>
              <DrawerBody>
                {/* Account details */}
                <DrawerNavGroup>
                  <DrawerGroupTitle>My Account</DrawerGroupTitle>
                  {user ? (
                    <>
                      <DrawerLink to="/profile" onClick={() => setIsMenuOpen(false)}>
                        <span>Profile Dashboard</span>
                        <ChevronDown size={14} style={{ transform: 'rotate(-90deg)' }} />
                      </DrawerLink>
                      <DrawerLink to="/profile?tab=orders" onClick={() => setIsMenuOpen(false)}>
                        <span>Track My Orders</span>
                        <ChevronDown size={14} style={{ transform: 'rotate(-90deg)' }} />
                      </DrawerLink>
                    </>
                  ) : (
                    <DrawerLink to="/login" onClick={() => setIsMenuOpen(false)}>
                      <span>Login / Register</span>
                      <ChevronDown size={14} style={{ transform: 'rotate(-90deg)' }} />
                    </DrawerLink>
                  )}
                </DrawerNavGroup>

                {/* Categories */}
                <DrawerNavGroup>
                  <DrawerGroupTitle>Categories</DrawerGroupTitle>
                  {["All", ...categories.map(c => c.name)].map((cat) => (
                    <DrawerCategoryButton
                      key={cat}
                      active={activeCategory === cat}
                      onClick={() => handleCategoryClick(cat)}
                    >
                      <span>{cat}</span>
                      <ChevronDown size={12} style={{ transform: 'rotate(-90deg)' }} />
                    </DrawerCategoryButton>
                  ))}
                </DrawerNavGroup>
              </DrawerBody>
            </MobileDrawerPanel>
          </>
        )}
      </AnimatePresence>
    </HeaderWrapper>
  );
};

export default Navbar;