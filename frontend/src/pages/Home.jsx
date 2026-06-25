import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useDispatch } from 'react-redux';
import axios from 'axios';
import {
  ShoppingBag, Star, Zap, ArrowRight, Mic, Eye,
  Search, Heart, Laptop, Shirt, Watch, Home as HomeIcon,
  Footprints, Gem, Tag, Clock, ChevronRight, Package, Truck, ChevronLeft,
  ShieldCheck, CheckCircle2, SlidersHorizontal, ArrowUpDown
} from 'lucide-react';
import { addToCart } from '../redux/cartSlice';
import SEO from '../components/SEO';
import {
  HomeContainer, ContentWrapper, HeroSection, SlideContainer, DarkOverlay,
  SlideContent, SlideTitle, SlideSubtitle, HeroButton, SlideArrow,
  DotIndicatorContainer, SliderDot, CategoryStripSection, ScrollablePillRow,
  CategoryPillButton, FlashSaleSection, FlashHeader, FlashTitle, FlashCountdown,
  TimerBox, FlashItemsRow, FlashCard, FlashCardImageLink, FlashCardImage,
  FlashDiscountBadge, FlashCardName, FlashPriceGroup, FlashSalePrice,
  FlashOriginalPrice, PromoGrid, RightPromoColumn, PromoBanner, PromoImage,
  PromoContent, PromoTag, PromoHeading, PromoButton, SectionTitle, ProductGrid,
  CardWrapper, WishlistHeartButton, CardImageLink, CardImage, QuickViewOverlay,
  QuickViewBadge, CardBrand, CardName, RatingRow, StarContainer, ReviewCountText,
  CostRow, PriceText, StruckPriceText, AddToCartBtn, SkeletonCardBox,
  SkeletonShimmer, BrandSection, MarqueeContainer, MarqueeRow, BrandLogoBox,
  CuratedSection, TabList, TabButton, CuratedContentWrapper, SearchOverlayContainer,
  FilterSidebar, FilterPanel, FilterHeading, CheckboxLabel, PriceRangeSlider,
  PriceIndicator, StarFilterButton, ToggleWrapper, ToggleSwitch, GridHeader,
  ResultHeading, SortDropdown
} from '../styles/Home.styles';

// Helper component for static stars
const StarRating = ({ count = 5, size = 13 }) => (
  <StarContainer>
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={size}
        style={{
          fill: i < count ? '#FFD700' : 'transparent',
          stroke: i < count ? '#FFD700' : 'rgba(26, 26, 46, 0.15)'
        }}
      />
    ))}
  </StarContainer>
);

// Fallback Product Card Image helper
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
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', backgroundColor: '#F8FAFC' }}>
        <Icon size={24} style={{ color: '#8A8A8A' }} />
        <span style={{ fontSize: '9px', color: '#8A8A8A', marginTop: '4px', textAlign: 'center', padding: '0 8px' }}>No Image</span>
      </div>
    );
  }
  return <CardImage src={src} alt={alt} className={className} loading="lazy" onError={() => setFailed(true)} />;
};

// ==========================================
// REACT HOME PAGE COMPONENT
// ==========================================

const Home = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // States for Hero Slider
  const [currentSlide, setCurrentSlide] = useState(0);
  const [sliderHovered, setSliderHovered] = useState(false);
  const sliderIntervalRef = useRef(null);

  // States for Curated Collections Tab
  const [activeTab, setActiveTab] = useState('picks'); // picks, new, best

  // States for Search & Filters (Phase 4 / search parameter)
  const [searchParams, setSearchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Extract params
  const keyword = searchParams.get('search') || '';
  const filterCategory = searchParams.get('category') || '';
  const filterRating = searchParams.get('rating') || '';
  const filterInStock = searchParams.get('inStock') === 'true';
  const filterMaxPrice = searchParams.get('maxPrice') || '';
  const sortBy = searchParams.get('sortBy') || 'relevance';

  const isSearching = !!(keyword || filterCategory || filterRating || filterInStock || filterMaxPrice);

  // Countdown timer for Flash Sale
  const [countdown, setCountdown] = useState({ h: 23, m: 59, s: 59 });

  // Wishlisted state tracking
  const [wishlist, setWishlist] = useState(() => {
    try {
      const stored = localStorage.getItem('vocomart_wishlist');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const toggleWishlist = (productId) => {
    setWishlist((prev) => {
      const updated = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      localStorage.setItem('vocomart_wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  // Mock fallbacks for products if database is offline
  const mockProducts = [
    {
      _id: 'mock1',
      name: "Alpha SoundWave 2.0 Speaker",
      brand: "SoundWave",
      category: { name: "Electronics" },
      price: 4999,
      originalPrice: 8499,
      isSale: true,
      countInStock: 5,
      image: "https://images.unsplash.com/photo-1545454675-3531b543be5d?w=400",
      reviews: [{ rating: 5 }, { rating: 5 }, { rating: 4 }]
    },
    {
      _id: 'mock2',
      name: "Premium Leather Messenger Bag",
      brand: "Hide & Craft",
      category: { name: "Accessories" },
      price: 3499,
      originalPrice: 5999,
      countInStock: 3,
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400",
      reviews: [{ rating: 5 }]
    },
    {
      _id: 'mock3',
      name: "Classic Khaki Cotton Hoodie",
      brand: "Outfitters",
      category: { name: "Fashion" },
      price: 2499,
      originalPrice: 3999,
      isSale: true,
      countInStock: 8,
      image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400",
      reviews: [{ rating: 4 }, { rating: 5 }]
    },
    {
      _id: 'mock4',
      name: "Sport Chronograph Waterproof Watch",
      brand: "Citizen",
      category: { name: "Accessories" },
      price: 6999,
      originalPrice: 9999,
      countInStock: 0,
      image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400",
      reviews: []
    },
    {
      _id: 'mock5',
      name: "Smart LED Bulb Home Automation Pack",
      brand: "Xiaomi",
      category: { name: "Home & Living" },
      price: 1999,
      originalPrice: 2999,
      countInStock: 12,
      image: "https://images.unsplash.com/photo-1550985616-10810253b84d?w=400",
      reviews: [{ rating: 5 }, { rating: 5 }]
    },
    {
      _id: 'mock6',
      name: "Hydration Flask Sports Bottle",
      brand: "Puma",
      category: { name: "Sports" },
      price: 1499,
      originalPrice: 2299,
      countInStock: 25,
      image: "https://images.unsplash.com/photo-1523362628745-0c100150b504?w=400",
      reviews: [{ rating: 4 }]
    }
  ];

  // Banners state from database
  const [banners, setBanners] = useState([]);

  // Fetch API details
  useEffect(() => {
    const fetchHomeData = async () => {
      try {
        const [prodRes, catRes, bannerRes] = await Promise.all([
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`),
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/categories`),
          axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/marketing/banners`).catch(() => ({ data: [] }))
        ]);
        setProducts(prodRes.data.products || prodRes.data);
        setCategories(catRes.data);
        setBanners(bannerRes.data || []);
      } catch (err) {
        console.error("API error, mapping mock data", err);
        // DB falls back
        setProducts(mockProducts);
        setCategories([
          { _id: 'c1', name: 'Fashion' },
          { _id: 'c2', name: 'Electronics' },
          { _id: 'c3', name: 'Home & Living' },
          { _id: 'c4', name: 'Beauty' },
          { _id: 'c5', name: 'Sports' },
          { _id: 'c6', name: 'Accessories' }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchHomeData();
  }, []);

  // Slider dot slide items list
  const defaultSlides = [
    {
      img: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1400',
      title: 'Audio Carnival Sale',
      subtitle: 'Premium acoustic headphones and speakers up to 50% Off.',
      link: '/?search=Headphones'
    },
    {
      img: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=1400',
      title: 'Style Elevation Activewear',
      subtitle: 'Refresh your active lifestyle with fresh cotton arrivals.',
      link: '/?search=Fashion'
    },
    {
      img: 'https://images.unsplash.com/photo-1550985616-10810253b84d?w=1400',
      title: 'Smart Home Sale',
      subtitle: 'Automate your lighting, rooms, and devices at discount rates.',
      link: '/?search=Home'
    },
    {
      img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=1400',
      title: 'Flash Deals Live',
      subtitle: 'Extreme clearance drops under countdown limit.',
      link: '/?search=Watches'
    },
    {
      img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=1400',
      title: 'Brand Week Carnival',
      subtitle: 'Top partner designs up to 40% Off.',
      link: '/?search=Sneakers'
    }
  ];

  const slides = useMemo(() => {
    if (banners && banners.length > 0) {
      return banners.map(b => ({
        img: b.imageUrl,
        title: b.title || 'Special Promotion',
        subtitle: b.subtitle || '',
        link: b.ctaLink || '/'
      }));
    }
    return defaultSlides;
  }, [banners]);


  // Auto Advance Hero Slides
  useEffect(() => {
    if (sliderHovered) {
      if (sliderIntervalRef.current) clearInterval(sliderIntervalRef.current);
      return;
    }
    sliderIntervalRef.current = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4000);

    return () => {
      if (sliderIntervalRef.current) clearInterval(sliderIntervalRef.current);
    };
  }, [sliderHovered]);

  // Flash Countdown Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        let { h, m, s } = prev;
        s--;
        if (s < 0) { s = 59; m--; }
        if (m < 0) { m = 59; h--; }
        if (h < 0) { return { h: 23, m: 59, s: 59 }; }
        return { h, m, s };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Filter products according to search selection criteria
  const filteredProducts = useMemo(() => {
    const list = products.length > 0 ? products : mockProducts;
    return list.filter((p) => {
      // Keyword (split by space to support multi-word queries in any order)
      if (keyword) {
        const words = keyword.toLowerCase().split(/\s+/).filter((w) => w.length > 0);
        const matchesAllWords = words.every((word) => {
          const matchesName = p.name?.toLowerCase().includes(word);
          const matchesBrand = p.brand?.toLowerCase().includes(word);
          const matchesCat = p.category?.name?.toLowerCase().includes(word);
          const matchesSubcat = p.subcategory?.toLowerCase().includes(word);
          return matchesName || matchesBrand || matchesCat || matchesSubcat;
        });
        if (!matchesAllWords) return false;
      }
      // Category (supports both name and ID matching)
      if (filterCategory && filterCategory !== 'All') {
        const matchesCat = 
          p.category?.name?.toLowerCase() === filterCategory.toLowerCase() ||
          p.category?._id?.toString() === filterCategory ||
          p.category === filterCategory;
        if (!matchesCat) return false;
      }
      // Rating
      if (filterRating) {
        const targetRating = Number(filterRating);
        const avg = p.reviews && p.reviews.length > 0
          ? p.reviews.reduce((acc, r) => acc + r.rating, 0) / p.reviews.length
          : 0;
        if (avg < targetRating) return false;
      }
      // In Stock
      if (filterInStock) {
        if (p.countInStock <= 0) return false;
      }
      // Max Price
      if (filterMaxPrice) {
        const limit = Number(filterMaxPrice);
        if (p.price > limit) return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') {
        const aAvg = a.reviews && a.reviews.length > 0 ? a.reviews.reduce((acc, r) => acc + r.rating, 0) / a.reviews.length : 0;
        const bAvg = b.reviews && b.reviews.length > 0 ? b.reviews.reduce((acc, r) => acc + r.rating, 0) / b.reviews.length : 0;
        return bAvg - aAvg;
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt || Date.now()) - new Date(a.createdAt || Date.now());
      }
      return 0; // relevance
    });
  }, [products, keyword, filterCategory, filterRating, filterInStock, filterMaxPrice, sortBy]);

  // Flash Sale products
  const flashSaleProducts = useMemo(() => {
    const source = products.length > 0 ? products : mockProducts;
    // Filter for products that are on sale (has comparePrice > price or isSale)
    const saleItems = source.filter(p => p.isSale || (p.comparePrice && p.comparePrice > p.price) || (p.tags && p.tags.includes('flash-sale')));
    
    // If no sale items exist, fallback to first 6 items with a simulated discount to prevent empty state
    const displayList = saleItems.length > 0 ? saleItems : source.slice(0, 6);
    
    return displayList.map((item) => {
      const original = item.comparePrice || item.originalPrice || Math.round(item.price * 1.4);
      const discountPercent = original > item.price ? Math.round(((original - item.price) / original) * 100) : 30;
      return {
        ...item,
        isSale: true,
        originalPrice: original,
        discountPercent
      };
    });
  }, [products]);

  // Collections Tab Products Mapping
  const tabProducts = useMemo(() => {
    const list = products.length > 0 ? products : mockProducts;
    if (activeTab === 'picks') return list.slice(0, 4);
    if (activeTab === 'new') return list.slice(Math.min(4, list.length - 1), Math.min(8, list.length));
    return list.slice(Math.min(2, list.length - 1), Math.min(6, list.length));
  }, [products, activeTab]);

  // Filters setup dispatch changes
  const updateFilterParam = (key, value) => {
    const newParams = new URLSearchParams(searchParams);
    if (value === '' || value === false || value === null || value === undefined) {
      newParams.delete(key);
    } else {
      newParams.set(key, String(value));
    }
    setSearchParams(newParams);
  };

  const handleClearAllFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  const handleAddToCart = (product, e) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.countInStock <= 0) return;
    dispatch(addToCart({
      ...product,
      selectedColor: product.colors?.[0] || '',
      selectedSize: product.sizes?.[0] || '',
      quantity: 1
    }));
  };

  return (
    <HomeContainer>
      <SEO title="VocoMart — Vibrant National Marketplace" description="Shop voice-enabled deals inside Pakistan's premium conversational marketplace." />

      <ContentWrapper>
        {/* CONDITIONAL SEARCH OVERLAY MODE */}
        {isSearching ? (
          <SearchOverlayContainer>
            {/* Sidebar filter controls */}
            <FilterSidebar>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: '800', textTransform: 'uppercase', color: '#8A8A8A' }}>Filters</span>
                <button
                  onClick={handleClearAllFilters}
                  style={{ background: 'none', border: 'none', color: '#F85606', fontSize: '11px', fontWeight: '750', textTransform: 'uppercase', cursor: 'pointer' }}
                >
                  Clear All
                </button>
              </div>

              {/* Category checkbox filters */}
              <FilterPanel>
                <FilterHeading>Category</FilterHeading>
                {categories.map((cat) => (
                  <CheckboxLabel key={cat._id}>
                    <input
                      type="checkbox"
                      checked={filterCategory.toLowerCase() === cat.name.toLowerCase()}
                      onChange={(e) => {
                        updateFilterParam('category', e.target.checked ? cat.name : '');
                      }}
                    />
                    <span>{cat.name}</span>
                  </CheckboxLabel>
                ))}
              </FilterPanel>

              {/* Price dual range */}
              <FilterPanel>
                <FilterHeading>Max Price (PKR)</FilterHeading>
                <PriceIndicator>
                  <span>0</span>
                  <span>Rs. {Number(filterMaxPrice || 50000).toLocaleString()}</span>
                </PriceIndicator>
                <PriceRangeSlider
                  type="range"
                  min="500"
                  max="50000"
                  step="500"
                  value={filterMaxPrice || 50000}
                  onChange={(e) => updateFilterParam('maxPrice', e.target.value)}
                />
              </FilterPanel>

              {/* Rating Star filters */}
              <FilterPanel>
                <FilterHeading>Customer Rating</FilterHeading>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {[5, 4, 3, 2].map((stars) => (
                    <StarFilterButton
                      key={stars}
                      active={filterRating === String(stars)}
                      onClick={() => updateFilterParam('rating', filterRating === String(stars) ? '' : stars)}
                    >
                      <StarRating count={stars} />
                      <span>& Up</span>
                    </StarFilterButton>
                  ))}
                </div>
              </FilterPanel>

              {/* Stock status toggle */}
              <FilterPanel>
                <FilterHeading>Availability</FilterHeading>
                <ToggleWrapper>
                  <span>In Stock Only</span>
                  <ToggleSwitch
                    on={filterInStock}
                    onClick={() => updateFilterParam('inStock', !filterInStock)}
                  />
                </ToggleWrapper>
              </FilterPanel>
            </FilterSidebar>

            {/* Right: Products grid */}
            <div>
              <GridHeader>
                <ResultHeading>
                  {filteredProducts.length} Results {keyword && <>for <span>"{keyword}"</span></>} {filterCategory && <>in <span>"{filterCategory}"</span></>}
                </ResultHeading>
                
                <SortDropdown>
                  <span>Sort By:</span>
                  <select value={sortBy} onChange={(e) => updateFilterParam('sortBy', e.target.value)}>
                    <option value="relevance">Relevance</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                    <option value="rating">Top Rated</option>
                    <option value="newest">Newest Arrivals</option>
                  </select>
                </SortDropdown>
              </GridHeader>

              {loading ? (
                <ProductGrid>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <SkeletonCardBox key={i}>
                      <SkeletonShimmer style={{ height: '180px' }} />
                      <SkeletonShimmer style={{ height: '14px', width: '40%' }} />
                      <SkeletonShimmer style={{ height: '18px', width: '85%' }} />
                      <SkeletonShimmer style={{ height: '14px', width: '50%' }} />
                      <SkeletonShimmer style={{ height: '36px', marginTop: '12px' }} />
                    </SkeletonCardBox>
                  ))}
                </ProductGrid>
              ) : filteredProducts.length === 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', backgroundColor: '#FFFFFF', border: '1px solid rgba(26,26,46,0.08)', borderRadius: '12px', padding: '60px 20px', textAlign: 'center' }}>
                  <Package size={48} style={{ color: '#8A8A8A', marginBottom: '16px' }} />
                  <h3 style={{ fontSize: '18px', fontWeight: '800', margin: '0 0 8px' }}>No products found</h3>
                  <p style={{ color: '#8A8A8A', fontSize: '14px', margin: '0 0 20px' }}>We couldn't find matches. Try adjusting your query or filter parameters.</p>
                  <button onClick={handleClearAllFilters} style={{ backgroundColor: '#F85606', color: '#FFFFFF', fontWeight: '750', padding: '10px 20px', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Reset Filters
                  </button>
                </div>
              ) : (
                <ProductGrid>
                  {filteredProducts.map((p) => {
                    const avgRating = p.reviews && p.reviews.length > 0
                      ? p.reviews.reduce((acc, r) => acc + r.rating, 0) / p.reviews.length
                      : 0;
                    return (
                      <CardWrapper
                        key={p._id}
                        as={motion.div}
                        whileHover={{ y: -4, boxShadow: '0 8px 25px rgba(26, 26, 46, 0.08)' }}
                        transition={{ duration: 0.25 }}
                      >
                        <WishlistHeartButton
                          as={motion.button}
                          whileTap={{ scale: 0.85 }}
                          filled={wishlist.includes(p._id)}
                          onClick={() => toggleWishlist(p._id)}
                        >
                          <Heart size={16} style={{ fill: wishlist.includes(p._id) ? '#FF3B3B' : 'transparent' }} />
                        </WishlistHeartButton>

                        <CardImageLink to={`/product/${p._id}`}>
                          <ProductImage src={p.image || p.images?.[0]} alt={p.name} category={p.category?.name} />
                          <QuickViewOverlay className="quickview">
                            <QuickViewBadge>
                              <Eye size={12} />
                              <span>Quick View</span>
                            </QuickViewBadge>
                          </QuickViewOverlay>
                        </CardImageLink>

                        <CardBrand>{p.brand || 'Exclusive'}</CardBrand>
                        <CardName to={`/product/${p._id}`}>{p.name}</CardName>
                        
                        <RatingRow>
                          <StarRating count={Math.round(avgRating)} />
                          <ReviewCountText>({p.reviews ? p.reviews.length : 0})</ReviewCountText>
                        </RatingRow>

                        <CostRow>
                          <PriceText>Rs. {p.price?.toLocaleString()}</PriceText>
                          {p.originalPrice && p.originalPrice > p.price && (
                            <StruckPriceText>Rs. {p.originalPrice?.toLocaleString()}</StruckPriceText>
                          )}
                        </CostRow>

                        <AddToCartBtn onClick={(e) => handleAddToCart(p, e)} disabled={p.countInStock <= 0}>
                          <ShoppingBag size={14} />
                          <span>{p.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
                        </AddToCartBtn>
                      </CardWrapper>
                    );
                  })}
                </ProductGrid>
              )}
            </div>
          </SearchOverlayContainer>
        ) : (
          /* STANDARD HOMEPAGE LANDING CONTENT */
          <>
            {/* 1. HERO SLIDER */}
            <HeroSection
              onMouseEnter={() => setSliderHovered(true)}
              onMouseLeave={() => setSliderHovered(false)}
            >
              <AnimatePresence initial={false} custom={currentSlide}>
                <SlideContainer
                  key={currentSlide}
                  as={motion.div}
                  style={{ backgroundImage: `url(${slides[currentSlide].img})` }}
                  initial={{ opacity: 0, x: 250 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -250 }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                >
                  <DarkOverlay />
                  <SlideContent>
                    <SlideTitle>{slides[currentSlide].title}</SlideTitle>
                    <SlideSubtitle>{slides[currentSlide].subtitle}</SlideSubtitle>
                    <HeroButton to={slides[currentSlide].link}>
                      <span>Shop Now</span>
                      <ArrowRight size={14} />
                    </HeroButton>
                  </SlideContent>
                </SlideContainer>
              </AnimatePresence>

              {/* Slider Arrows */}
              <SlideArrow
                className="left"
                onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
              >
                <ChevronLeft size={20} />
              </SlideArrow>
              <SlideArrow
                className="right"
                onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
              >
                <ChevronRight size={20} />
              </SlideArrow>

              {/* Dot Indicators */}
              <DotIndicatorContainer>
                {slides.map((_, i) => (
                  <SliderDot
                    key={i}
                    active={currentSlide === i}
                    onClick={() => setCurrentSlide(i)}
                  />
                ))}
              </DotIndicatorContainer>
            </HeroSection>

            {/* 2. CATEGORY PILL STRIP */}
            <CategoryStripSection>
              <ScrollablePillRow>
                <CategoryPillButton
                  key="All"
                  active={!filterCategory}
                  onClick={() => updateFilterParam('category', '')}
                >
                  <span>✨</span>
                  <span>All</span>
                </CategoryPillButton>
                {categories.map((cat) => (
                  <CategoryPillButton
                    key={cat._id}
                    active={filterCategory.toLowerCase() === cat.name.toLowerCase()}
                    onClick={() => {
                      updateFilterParam('category', cat.name);
                    }}
                  >
                    <span>{cat.icon || '📦'}</span>
                    <span>{cat.name}</span>
                  </CategoryPillButton>
                ))}
              </ScrollablePillRow>
            </CategoryStripSection>

            {/* 3. FLASH SALE COUNTDOWN TICKER */}
            <FlashSaleSection>
              <FlashHeader>
                <FlashTitle>
                  <span>⚡ Flash Sale</span>
                </FlashTitle>
                <FlashCountdown>
                  <Clock size={16} />
                  <span>Ends In:</span>
                  <TimerBox>{String(countdown.h).padStart(2, '0')}</TimerBox>:
                  <TimerBox>{String(countdown.m).padStart(2, '0')}</TimerBox>:
                  <TimerBox>{String(countdown.s).padStart(2, '0')}</TimerBox>
                </FlashCountdown>
              </FlashHeader>

              <FlashItemsRow>
                {flashSaleProducts.map((p) => (
                  <FlashCard key={p._id}>
                    <FlashCardImageLink to={`/product/${p._id}`}>
                      <FlashDiscountBadge>-{p.discountPercent}%</FlashDiscountBadge>
                      <ProductImage src={p.image || p.images?.[0]} alt={p.name} category={p.category?.name} />
                    </FlashCardImageLink>
                    <FlashCardName>{p.name}</FlashCardName>
                    <FlashPriceGroup>
                      <FlashSalePrice>Rs. {p.price?.toLocaleString()}</FlashSalePrice>
                      <FlashOriginalPrice>Rs. {p.originalPrice?.toLocaleString()}</FlashOriginalPrice>
                    </FlashPriceGroup>
                  </FlashCard>
                ))}
              </FlashItemsRow>
            </FlashSaleSection>

            {/* 4. DUAL PROMO AD GRID */}
            <PromoGrid>
              {/* Large Left Banner */}
              <PromoBanner
                gradient="linear-gradient(135deg, #1C0A35 0%, #3B1259 100%)"
                large
                as={motion.div}
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
              >
                <PromoImage src="https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600" />
                <PromoContent large>
                  <PromoTag>SUPER SALE</PromoTag>
                  <PromoHeading large>Audio Carnival Up to 50% Off</PromoHeading>
                  <PromoButton to="/?search=Headphones" accent>Shop Now</PromoButton>
                </PromoContent>
              </PromoBanner>

              {/* Right Small Banners */}
              <RightPromoColumn>
                <PromoBanner
                  gradient="linear-gradient(135deg, #0A2E2F 0%, #155E63 100%)"
                  as={motion.div}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <PromoImage src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600" />
                  <PromoContent>
                    <PromoTag>NEW TRENDS</PromoTag>
                    <PromoHeading>Style Elevation Activewear</PromoHeading>
                    <PromoButton to="/?search=Fashion">View Trends</PromoButton>
                  </PromoContent>
                </PromoBanner>

                <PromoBanner
                  gradient="linear-gradient(135deg, #0D1B2A 0%, #1B263B 100%)"
                  as={motion.div}
                  whileHover={{ scale: 1.02 }}
                  transition={{ duration: 0.3 }}
                >
                  <PromoImage src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600" />
                  <PromoContent>
                    <PromoTag style={{ backgroundColor: '#FFD700', color: '#1A1A2E' }}>Hot Pick</PromoTag>
                    <PromoHeading style={{ color: '#FFD700' }}>Smart Accessories</PromoHeading>
                    <PromoButton to="/?search=Accessories" accent>Explore</PromoButton>
                  </PromoContent>
                </PromoBanner>
              </RightPromoColumn>
            </PromoGrid>

            {/* 5. FEATURED PRODUCTS GRID */}
            <section style={{ marginBottom: '40px' }}>
              <SectionTitle>Featured Products</SectionTitle>
              {loading ? (
                <ProductGrid>
                  {Array.from({ length: 8 }).map((_, i) => (
                    <SkeletonCardBox key={i}>
                      <SkeletonShimmer style={{ height: '180px' }} />
                      <SkeletonShimmer style={{ height: '14px', width: '40%' }} />
                      <SkeletonShimmer style={{ height: '18px', width: '85%' }} />
                      <SkeletonShimmer style={{ height: '14px', width: '50%' }} />
                      <SkeletonShimmer style={{ height: '36px', marginTop: '12px' }} />
                    </SkeletonCardBox>
                  ))}
                </ProductGrid>
              ) : (
                <ProductGrid id="featured-grid">
                  {products.slice(0, 8).map((p) => {
                    const avgRating = p.reviews && p.reviews.length > 0
                      ? p.reviews.reduce((acc, r) => acc + r.rating, 0) / p.reviews.length
                      : 0;
                    return (
                      <CardWrapper
                        key={p._id}
                        as={motion.div}
                        whileHover={{ y: -4, boxShadow: '0 8px 25px rgba(26, 26, 46, 0.08)' }}
                        transition={{ duration: 0.25 }}
                      >
                        <WishlistHeartButton
                          as={motion.button}
                          whileTap={{ scale: 0.85 }}
                          filled={wishlist.includes(p._id)}
                          onClick={() => toggleWishlist(p._id)}
                        >
                          <Heart size={16} style={{ fill: wishlist.includes(p._id) ? '#FF3B3B' : 'transparent' }} />
                        </WishlistHeartButton>

                        <CardImageLink to={`/product/${p._id}`}>
                          <ProductImage src={p.image || p.images?.[0]} alt={p.name} category={p.category?.name} />
                          <QuickViewOverlay className="quickview">
                            <QuickViewBadge>
                              <Eye size={12} />
                              <span>Quick View</span>
                            </QuickViewBadge>
                          </QuickViewOverlay>
                        </CardImageLink>

                        <CardBrand>{p.brand || 'Exclusive'}</CardBrand>
                        <CardName to={`/product/${p._id}`}>{p.name}</CardName>
                        
                        <RatingRow>
                          <StarRating count={Math.round(avgRating)} />
                          <ReviewCountText>({p.reviews ? p.reviews.length : 0})</ReviewCountText>
                        </RatingRow>

                        <CostRow>
                          <PriceText>Rs. {p.price?.toLocaleString()}</PriceText>
                          {p.originalPrice && p.originalPrice > p.price && (
                            <StruckPriceText>Rs. {p.originalPrice?.toLocaleString()}</StruckPriceText>
                          )}
                        </CostRow>

                        <AddToCartBtn onClick={(e) => handleAddToCart(p, e)} disabled={p.countInStock <= 0}>
                          <ShoppingBag size={14} />
                          <span>{p.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
                        </AddToCartBtn>
                      </CardWrapper>
                    );
                  })}
                </ProductGrid>
              )}
            </section>

            {/* 6. BRAND SHOWCASE ROW */}
            <BrandSection>
              <SectionTitle style={{ display: 'inline-block', marginBottom: '24px' }}>Official Brands</SectionTitle>
              <MarqueeContainer>
                <MarqueeRow>
                  {/* Map twice to enable seamless loop */}
                  {["SAMSUNG", "SONY", "HUAWEI", "OUTFITTERS", "KHAADI", "SAPPHIRE", "APPLE", "XIAOMI", "SAMSUNG", "SONY", "HUAWEI", "OUTFITTERS", "KHAADI", "SAPPHIRE", "APPLE", "XIAOMI"].map((brand, idx) => (
                    <BrandLogoBox key={idx} onClick={() => navigate(`/?search=${brand}`)}>
                      {brand}
                    </BrandLogoBox>
                  ))}
                </MarqueeRow>
              </MarqueeContainer>
            </BrandSection>

            {/* 7. CURATED COLLECTIONS */}
            <CuratedSection>
              <TabList>
                <TabButton active={activeTab === 'picks'} onClick={() => setActiveTab('picks')}>
                  <span>🔥</span>
                  <span>Top Picks</span>
                </TabButton>
                <TabButton active={activeTab === 'new'} onClick={() => setActiveTab('new')}>
                  <span>🆕</span>
                  <span>New Arrivals</span>
                </TabButton>
                <TabButton active={activeTab === 'best'} onClick={() => setActiveTab('best')}>
                  <span>⭐</span>
                  <span>Best Sellers</span>
                </TabButton>
              </TabList>

              <CuratedContentWrapper>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.25 }}
                  >
                    <ProductGrid>
                      {tabProducts.map((p) => {
                        const avgRating = p.reviews && p.reviews.length > 0
                          ? p.reviews.reduce((acc, r) => acc + r.rating, 0) / p.reviews.length
                          : 0;
                        return (
                          <CardWrapper
                            key={p._id}
                            as={motion.div}
                            whileHover={{ y: -4, boxShadow: '0 8px 25px rgba(26, 26, 46, 0.08)' }}
                            transition={{ duration: 0.25 }}
                          >
                            <WishlistHeartButton
                              as={motion.button}
                              whileTap={{ scale: 0.85 }}
                              filled={wishlist.includes(p._id)}
                              onClick={() => toggleWishlist(p._id)}
                            >
                              <Heart size={16} style={{ fill: wishlist.includes(p._id) ? '#FF3B3B' : 'transparent' }} />
                            </WishlistHeartButton>

                            <CardImageLink to={`/product/${p._id}`}>
                              <ProductImage src={p.image || p.images?.[0]} alt={p.name} category={p.category?.name} />
                              <QuickViewOverlay className="quickview">
                                <QuickViewBadge>
                                  <Eye size={12} />
                                  <span>Quick View</span>
                                </QuickViewBadge>
                              </QuickViewOverlay>
                            </CardImageLink>

                            <CardBrand>{p.brand || 'Exclusive'}</CardBrand>
                            <CardName to={`/product/${p._id}`}>{p.name}</CardName>
                            
                            <RatingRow>
                              <StarRating count={Math.round(avgRating)} />
                              <ReviewCountText>({p.reviews ? p.reviews.length : 0})</ReviewCountText>
                            </RatingRow>

                            <CostRow>
                              <PriceText>Rs. {p.price?.toLocaleString()}</PriceText>
                              {p.originalPrice && p.originalPrice > p.price && (
                                <StruckPriceText>Rs. {p.originalPrice?.toLocaleString()}</StruckPriceText>
                              )}
                            </CostRow>

                            <AddToCartBtn onClick={(e) => handleAddToCart(p, e)} disabled={p.countInStock <= 0}>
                              <ShoppingBag size={14} />
                              <span>{p.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
                            </AddToCartBtn>
                          </CardWrapper>
                        );
                      })}
                    </ProductGrid>
                  </motion.div>
                </AnimatePresence>
              </CuratedContentWrapper>
            </CuratedSection>
          </>
        )}
      </ContentWrapper>
    </HomeContainer>
  );
};

export default Home;