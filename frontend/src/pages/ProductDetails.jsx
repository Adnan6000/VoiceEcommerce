import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import {
  ShoppingBag, Star, ArrowLeft, Truck,
  Zap, Package, Heart,
  Minus, Plus, X, AlertCircle, ChevronLeft, ChevronRight
} from 'lucide-react';
import SEO from '../components/SEO';
import {
  DetailsContainer, ContentWrapper, BackLink, TwoColumnGrid,
  GalleryContainer, MainImageContainer, MainImage, MagnifierOverlay,
  ThumbnailStrip, ThumbnailButton,
  LightboxBackdrop, LightboxContent, LightboxImage, LightboxClose, LightboxArrow,
  BuyBox, Title, BrandRow, RatingSummary, PriceBox, BigPrice, OriginalPriceText,
  DiscountBadge, StockBadge,
  VariantGroup, VariantLabel, ColorSwatchesRow, ColorCircle, SwatchCheckMark,
  SizePillsRow, SizePillButton,
  QtyRow, StepperContainer, StepperBtn, StepperInput,
  ActionsGroup, CartAddBtn, BuyNowBtn, DeliveryRow,
  SellerCard, SellerInfo, SellerAvatar, SellerName, SellerLink,
  TabsSection, TabHeadingsList, TabTitleBtn, SpecTable,
  RatingsSummaryBox, AvgRatingCol, LargeRatingNumber, StarBarsGrid, StarBarRow,
  BarTrack, BarFill, BarCountText,
  ReviewFiltersList, ReviewFilterBtn, ReviewCard, ReviewHeader, ReviewUser,
  ReviewAvatar, VerifiedBadge, ReviewDate,
  SectionTitle, RelatedCarouselSection, RelatedList, RelatedCardOuter,
  CardWrapper, WishlistHeartButton, CardImageLink, CardImage, CardBrand, CardName,
  RatingRow, StarContainer, ReviewCountText, CostRow, PriceText, StruckPriceText,
  AddToCartBtn
} from '../styles/ProductDetails.styles';

// ==========================================
// HELPER COMPONENTS
// ==========================================

// Custom Star Rating Row
const ReviewStarRating = ({ count = 5, size = 12 }) => (
  <StarContainer>
    {Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        size={size}
        style={{
          fill: i < count ? '#FFD700' : 'transparent',
          stroke: i < count ? '#FFD700' : 'rgba(26,26,46,0.15)'
        }}
      />
    ))}
  </StarContainer>
);

// Fallback Product Card Image helper
const ProductImage = ({ src, alt, category }) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', width: '100%', height: '100%', backgroundColor: '#F8FAFC' }}>
        <Package size={24} style={{ color: '#8A8A8A' }} />
        <span style={{ fontSize: '9px', color: '#8A8A8A', marginTop: '4px', textAlign: 'center', padding: '0 8px' }}>No Image</span>
      </div>
    );
  }
  return <CardImage src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />;
};

// Fallback Product Card for related items
const RelatedCard = ({ product, wishlist, toggleWishlist, onAddToCart }) => {
  const avg = product.reviews && product.reviews.length > 0
    ? product.reviews.reduce((acc, r) => acc + r.rating, 0) / product.reviews.length
    : 0;
  return (
    <CardWrapper
      as={motion.div}
      whileHover={{ y: -4, boxShadow: '0 8px 25px rgba(26, 26, 46, 0.08)' }}
      transition={{ duration: 0.25 }}
      style={{ width: '100%' }}
    >
      <WishlistHeartButton
        as={motion.button}
        whileTap={{ scale: 0.85 }}
        filled={wishlist.includes(product._id)}
        onClick={() => toggleWishlist(product._id)}
      >
        <Heart size={14} style={{ fill: wishlist.includes(product._id) ? '#FF3B3B' : 'transparent' }} />
      </WishlistHeartButton>

      <CardImageLink to={`/product/${product._id}`}>
        <ProductImage src={product.image || product.images?.[0]} alt={product.name} category={product.category?.name} />
      </CardImageLink>

      <CardBrand>{product.brand || 'Exclusive'}</CardBrand>
      <CardName to={`/product/${product._id}`}>{product.name}</CardName>
      
      <RatingRow>
        <ReviewStarRating count={Math.round(avg)} />
        <ReviewCountText>({product.reviews ? product.reviews.length : 0})</ReviewCountText>
      </RatingRow>

      <CostRow>
        <PriceText>Rs. {product.price?.toLocaleString()}</PriceText>
        {product.originalPrice && product.originalPrice > product.price && (
          <StruckPriceText>Rs. {product.originalPrice?.toLocaleString()}</StruckPriceText>
        )}
      </CostRow>

      <AddToCartBtn onClick={(e) => onAddToCart(product, e)} disabled={product.countInStock <= 0}>
        <ShoppingBag size={12} />
        <span>{product.countInStock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
      </AddToCartBtn>
    </CardWrapper>
  );
};

// ==========================================
// REACT PRODUCT DETAILS PAGE COMPONENT
// ==========================================

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [product, setProduct] = useState({});
  const [reviews, setReviews] = useState([]);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedColor, setSelectedColor] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState('description');
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Inline magnifier zoom state
  const [showZoom, setShowZoom] = useState(false);
  const [zoomPos, setZoomPos] = useState({ x: 50, y: 50 });

  // Lightbox state
  const [showLightbox, setShowLightbox] = useState(false);

  // Review states
  const [reviewFilter, setReviewFilter] = useState('All');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [eligibility, setEligibility] = useState({ eligible: false, checked: false, message: '' });
  const [mediaUrl, setMediaUrl] = useState('');
  const [uploadingMedia, setUploadingMedia] = useState(false);

  const reviewsSectionRef = useRef(null);

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  // Wishlist state loading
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
        ? prev.filter((pid) => pid !== productId)
        : [...prev, productId];
      localStorage.setItem('vocomart_wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    const checkEligibility = async () => {
      if (!userInfo) return;
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/products/${id}/review-eligibility`,
          config
        );
        setEligibility({ eligible: data.eligible, checked: true, message: data.message || '' });
      } catch (err) {
        console.error("Error checking review eligibility:", err);
      }
    };
    checkEligibility();
  }, [id, userInfo?.token]);

  const handleMediaUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploadingMedia(true);
    setSubmitError('');

    try {
      const config = {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${userInfo.token}`
        }
      };

      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/upload/proof`,
        formData,
        config
      );

      setMediaUrl(data.imageUrl);
    } catch (err) {
      console.error("Error uploading media:", err);
      setSubmitError(err.response?.data?.message || 'Failed to upload photo file');
    } finally {
      setUploadingMedia(false);
    }
  };

  const fetchProductAndRelated = async () => {
    try {
      const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products/${id}`);
      setProduct(data);
      
      // Auto-select first variant color/size if available
      const colors = data.variants?.map(v => v.color).filter(c => c && String(c).trim() !== '') || [];
      const uniqueColors = colors.length > 0 ? [...new Set(colors)] : (data.colors || []).filter(c => c && String(c).trim() !== '');
      const sizes = data.variants?.map(v => v.size).filter(Boolean) || [];
      const uniqueSizes = sizes.length > 0 ? [...new Set(sizes)] : (data.sizes || []);

      if (uniqueColors.length > 0) setSelectedColor(uniqueColors[0]);
      if (uniqueSizes.length > 0) setSelectedSize(uniqueSizes[0]);

      // Fetch reviews
      try {
        const { data: reviewsData } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/reviews?product=${id}&approved=true`
        );
        setReviews(reviewsData);
      } catch (err) {
        console.error("Error fetching reviews", err);
      }

      // Fetch related products by same category
      if (data.category?._id) {
        try {
          const { data: relatedRes } = await axios.get(
            `${import.meta.env.VITE_BACKEND_URL}/api/products?category=${data.category._id}&limit=7`
          );
          const related = (relatedRes.products || relatedRes)
            .filter(p => p._id !== id)
            .slice(0, 6);
          setRelatedProducts(related);
        } catch (relErr) {
          console.error("Error fetching related products", relErr);
        }
      }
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
    setQuantity(1);
  }, [id]);

  // Extract unique colors/sizes from variants or flat fields
  const colors = product.variants?.map(v => v.color).filter(c => c && String(c).trim() !== '') || [];
  const uniqueColors = colors.length > 0 ? [...new Set(colors)] : (product.colors || []).filter(c => c && String(c).trim() !== '');
  const sizes = product.variants?.map(v => v.size).filter(Boolean) || [];
  const uniqueSizes = sizes.length > 0 ? [...new Set(sizes)] : (product.sizes || []);

  // Determine active variant based on selection
  const activeVariant = product.variants?.find(v => 
    (!selectedColor || v.color?.toLowerCase() === selectedColor.toLowerCase()) &&
    (!selectedSize || v.size?.toLowerCase() === selectedSize.toLowerCase())
  );

  // Dynamic pricing & stock level calculation
  const currentPrice = (product.price || 0) + (activeVariant?.additionalPrice || 0);
  const currentStock = activeVariant ? activeVariant.stock : (product.countInStock || 0);
  const isInStock = currentStock > 0;

  // Images list - use only this product's own images
  const productImages = useMemo(() => {
    const imgs = [];
    if (product.images && product.images.length > 0) {
      imgs.push(...product.images);
    }
    if (product.image && !imgs.includes(product.image)) {
      imgs.unshift(product.image);
    }
    return imgs.length > 0 ? imgs : [];
  }, [product.images, product.image]);

  const handleAddToCart = () => {
    dispatch(addToCart({
      ...product,
      price: currentPrice, // override with variant price
      selectedColor,
      selectedSize,
      quantity
    }));
    alert("Added to cart!");
  };

  const handleBuyNow = () => {
    dispatch(addToCart({
      ...product,
      price: currentPrice,
      selectedColor,
      selectedSize,
      quantity
    }));
    navigate('/checkout');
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
        `${import.meta.env.VITE_BACKEND_URL}/api/reviews`,
        { product: id, rating: reviewRating, body: reviewComment, title: 'Product Review' },
        config
      );
      setSubmitSuccess(true);
      setReviewComment('');
      setReviewRating(5);
      setMediaUrl('');
      fetchProductAndRelated();
    } catch (err) {
      setSubmitError(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  // Inline magnifier — track mouse position as percentage
  const handleMouseMove = (e) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomPos({ x, y });
  };

  // Filtered reviews listing
  const safeReviews = Array.isArray(reviews) ? reviews : [];
  const safeProductReviews = (product && Array.isArray(product.reviews)) ? product.reviews : [];

  const filteredReviews = useMemo(() => {
    const source = safeReviews.length > 0 ? safeReviews : safeProductReviews;
    const normalized = source.map(r => ({
      name: r?.user?.name || r?.name || 'Anonymous User',
      comment: r?.body || r?.comment || '',
      rating: r?.rating || 5,
      createdAt: r?.createdAt,
      mediaUrl: r?.mediaUrl || ''
    }));
    if (reviewFilter === 'All') return normalized;
    return normalized.filter((r) => r.rating === Number(reviewFilter));
  }, [safeReviews, safeProductReviews, reviewFilter]);

  // Star bar metrics calculation
  const reviewStats = useMemo(() => {
    const stats = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0, total: 0 };
    const source = safeReviews.length > 0 ? safeReviews : safeProductReviews;
    source.forEach((r) => {
      if (r && stats[r.rating] !== undefined) {
        stats[r.rating]++;
        stats.total++;
      }
    });
    return stats;
  }, [safeReviews, safeProductReviews]);

  if (loading) {
    return (
      <DetailsContainer>
        <ContentWrapper>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
            <div style={{ height: '400px', backgroundColor: '#FFFFFF', borderRadius: '12px' }} className="skeleton" />
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <div style={{ height: '24px', width: '30%', backgroundColor: '#FFFFFF' }} className="skeleton" />
              <div style={{ height: '40px', width: '80%', backgroundColor: '#FFFFFF' }} className="skeleton" />
              <div style={{ height: '24px', width: '40%', backgroundColor: '#FFFFFF' }} className="skeleton" />
              <div style={{ height: '80px', backgroundColor: '#FFFFFF' }} className="skeleton" />
            </div>
          </div>
        </ContentWrapper>
      </DetailsContainer>
    );
  }

  if (error || !product._id) {
    return (
      <DetailsContainer>
        <ContentWrapper style={{ textAlign: 'center', padding: '100px 0' }}>
          <AlertCircle size={48} style={{ color: '#FF3B3B', marginBottom: '16px' }} />
          <h2>Product Not Found</h2>
          <p style={{ color: '#8A8A8A' }}>We couldn't retrieve details for this item.</p>
          <BackLink to="/">Back to Home</BackLink>
        </ContentWrapper>
      </DetailsContainer>
    );
  }

  const numReviews = safeReviews.length > 0 ? safeReviews.length : safeProductReviews.length;
  const rating = safeReviews.length > 0
    ? safeReviews.reduce((acc, r) => acc + (r?.rating || 0), 0) / safeReviews.length
    : (numReviews > 0 ? safeProductReviews.reduce((acc, r) => acc + (r?.rating || 0), 0) / numReviews : 0);

  // Calculate discount percentage
  const discountPercent = product.originalPrice && product.originalPrice > currentPrice
    ? Math.round(((product.originalPrice - currentPrice) / product.originalPrice) * 100)
    : 0;

  return (
    <DetailsContainer>
      <ContentWrapper>
        <BackLink to="/">
          <ArrowLeft size={16} />
          <span>Back to Products</span>
        </BackLink>

        <SEO title={product.name} description={product.description} />

        <TwoColumnGrid>
          {/* LEFT COLUMN: GALLERY */}
          <GalleryContainer>
            {productImages.length > 0 ? (
              <>
                <MainImageContainer
                  onMouseMove={handleMouseMove}
                  onMouseEnter={() => setShowZoom(true)}
                  onMouseLeave={() => setShowZoom(false)}
                  onClick={() => setShowLightbox(true)}
                >
                  <MainImage
                    src={productImages[Math.min(currentImageIndex, productImages.length - 1)]}
                    alt={product.name}
                    loading="lazy"
                  />

                  {/* Inline magnifier zoom overlay */}
                  <MagnifierOverlay
                    $visible={showZoom}
                    $img={productImages[Math.min(currentImageIndex, productImages.length - 1)]}
                    $x={zoomPos.x}
                    $y={zoomPos.y}
                    $zoom={250}
                  />
                </MainImageContainer>

                {/* Thumbnail selector */}
                {productImages.length > 1 && (
                  <ThumbnailStrip>
                    {productImages.map((img, idx) => (
                      <ThumbnailButton
                        key={idx}
                        selected={idx === currentImageIndex}
                        onClick={() => setCurrentImageIndex(idx)}
                      >
                        <img src={img} alt={`thumbnail-${idx}`} loading="lazy" />
                      </ThumbnailButton>
                    ))}
                  </ThumbnailStrip>
                )}
              </>
            ) : (
              <MainImageContainer style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#F8FAFC' }}>
                <div style={{ textAlign: 'center', color: '#8A8A8A' }}>
                  <Package size={48} />
                  <p style={{ fontSize: '14px', marginTop: '8px' }}>No image available</p>
                </div>
              </MainImageContainer>
            )}
          </GalleryContainer>

          {/* RIGHT COLUMN: BUY BOX Sticky */}
          <BuyBox>
            <BrandRow>
              <span>Brand:</span>
              <Link to={`/?search=${product.brand || 'Exclusive'}`}>{product.brand || 'VocoMart Exclusive'}</Link>
              <span style={{ margin: '0 4px' }}>•</span>
              <span>SKU: {product._id?.substring(0, 10).toUpperCase()}</span>
            </BrandRow>

            <Title>{product.name}</Title>

            <RatingSummary onClick={() => {
              setActiveTab('reviews');
              reviewsSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
            }}>
              <ReviewStarRating count={Math.round(rating)} size={15} />
              <span style={{ fontSize: '13px', fontWeight: '750', color: '#F85606' }}>
                {rating.toFixed(1)}
              </span>
              <span style={{ fontSize: '12px', color: '#8A8A8A' }}>
                ({numReviews} reviews)
              </span>
            </RatingSummary>

            <PriceBox>
              <BigPrice>Rs. {currentPrice.toLocaleString()}</BigPrice>
              {product.originalPrice && product.originalPrice > currentPrice && (
                <>
                  <OriginalPriceText>Rs. {product.originalPrice.toLocaleString()}</OriginalPriceText>
                  <DiscountBadge>{discountPercent}% OFF</DiscountBadge>
                </>
              )}
            </PriceBox>

            <StockBadge inStock={isInStock}>
              {isInStock ? 'In Stock' : 'Out of Stock'}
            </StockBadge>

            {/* Color swatches variant */}
            {uniqueColors.length > 0 && (
              <VariantGroup>
                <VariantLabel>Color: <span>{selectedColor}</span></VariantLabel>
                <ColorSwatchesRow>
                  {uniqueColors.map((color) => {
                    const isOos = product.variants?.find(v => v.color?.toLowerCase() === color.toLowerCase() && (!selectedSize || v.size?.toLowerCase() === selectedSize.toLowerCase()))?.stock === 0;
                    return (
                      <ColorCircle
                        key={color}
                        colorCode={color.toLowerCase()}
                        selected={selectedColor === color}
                        onClick={() => setSelectedColor(color)}
                        disabled={isOos}
                        title={color + (isOos ? ' (Out of stock)' : '')}
                      >
                        {selectedColor === color && (
                          <SwatchCheckMark dark={['black', 'navy', 'blue', 'dark'].some(c => color.toLowerCase().includes(c))} />
                        )}
                        {isOos && (
                          <div style={{ position: 'absolute', top: '50%', left: '0', width: '100%', height: '1.5px', backgroundColor: '#FF3B3B', transform: 'rotate(-45deg)' }} />
                        )}
                      </ColorCircle>
                    );
                  })}
                </ColorSwatchesRow>
              </VariantGroup>
            )}

            {/* Size swatches variant */}
            {uniqueSizes.length > 0 && (
              <VariantGroup>
                <VariantLabel>Size: <span>{selectedSize}</span></VariantLabel>
                <SizePillsRow>
                  {uniqueSizes.map((size) => (
                    <SizePillButton
                      key={size}
                      selected={selectedSize === size}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </SizePillButton>
                  ))}
                </SizePillsRow>
              </VariantGroup>
            )}

            {/* Quantity stepper */}
            <QtyRow>
              <span style={{ fontSize: '13px', fontWeight: '750' }}>Quantity:</span>
              <StepperContainer>
                <StepperBtn
                  type="button"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >
                  <Minus size={14} />
                </StepperBtn>
                <StepperInput>{quantity}</StepperInput>
                <StepperBtn
                  type="button"
                  onClick={() => setQuantity(q => Math.min(currentStock || 99, q + 1))}
                  disabled={quantity >= (currentStock || 99)}
                >
                  <Plus size={14} />
                </StepperBtn>
              </StepperContainer>
            </QtyRow>

            {/* CTA action buttons */}
            <ActionsGroup>
              <CartAddBtn disabled={!isInStock} onClick={handleAddToCart}>
                <ShoppingBag size={18} />
                <span>Add to Cart</span>
              </CartAddBtn>
              <BuyNowBtn disabled={!isInStock} onClick={handleBuyNow}>
                <Zap size={18} />
                <span>Buy Now</span>
              </BuyNowBtn>
            </ActionsGroup>

            <DeliveryRow>
              <Truck size={14} style={{ color: '#00B074' }} />
              <span>Estimated Delivery: 3–5 business days</span>
            </DeliveryRow>

            {/* Seller profile card */}
            <SellerCard>
              <SellerInfo>
                <SellerAvatar>
                  {(product.supplier?.name || product.brand || 'VM')[0].toUpperCase()}
                </SellerAvatar>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <SellerName>{product.supplier?.brand_name || product.supplier?.name || product.brand || 'VocoMart Verified Seller'}</SellerName>
                  <span style={{ fontSize: '10px', color: '#8A8A8A', fontWeight: '600' }}>96% Positive Feedback</span>
                </div>
              </SellerInfo>
              <SellerLink to="/">View Shop</SellerLink>
            </SellerCard>
          </BuyBox>
        </TwoColumnGrid>

        {/* LIGHTBOX FOR ZOOM IMAGES */}
        <AnimatePresence>
          {showLightbox && (
            <LightboxBackdrop
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <LightboxContent>
                <LightboxClose onClick={() => setShowLightbox(false)}>
                  <X size={16} />
                  <span>Close</span>
                </LightboxClose>
                <LightboxImage src={productImages[currentImageIndex]} alt={product.name} />
                
                {productImages.length > 1 && (
                  <>
                    <LightboxArrow
                      className="left"
                      onClick={() => setCurrentImageIndex((prev) => (prev - 1 + productImages.length) % productImages.length)}
                    >
                      <ChevronLeft size={24} />
                    </LightboxArrow>
                    <LightboxArrow
                      className="right"
                      onClick={() => setCurrentImageIndex((prev) => (prev + 1) % productImages.length)}
                    >
                      <ChevronRight size={24} />
                    </LightboxArrow>
                  </>
                )}
              </LightboxContent>
            </LightboxBackdrop>
          )}
        </AnimatePresence>

        {/* TABS BOTTOM PANEL */}
        <TabsSection ref={reviewsSectionRef}>
          <TabHeadingsList>
            <TabTitleBtn active={activeTab === 'description'} onClick={() => setActiveTab('description')}>
              Description
            </TabTitleBtn>
            <TabTitleBtn active={activeTab === 'specifications'} onClick={() => setActiveTab('specifications')}>
              Specifications
            </TabTitleBtn>
            <TabTitleBtn active={activeTab === 'shipping'} onClick={() => setActiveTab('shipping')}>
              Shipping & Returns
            </TabTitleBtn>
            <TabTitleBtn active={activeTab === 'reviews'} onClick={() => setActiveTab('reviews')}>
              Reviews ({numReviews})
            </TabTitleBtn>
          </TabHeadingsList>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
              style={{ textAlign: 'left' }}
            >
              {activeTab === 'description' && (
                <div
                  style={{ fontSize: '14px', lineHeight: '1.6', color: '#4A4A5A' }}
                  dangerouslySetInnerHTML={{ __html: product.description || 'No description provided.' }}
                />
              )}

              {activeTab === 'specifications' && (
                <SpecTable>
                  <tbody>
                    {product.specifications && product.specifications.length > 0 ? (
                      product.specifications.map((spec, idx) => (
                        <tr key={idx}>
                          <td>{spec.key}</td>
                          <td>{spec.value}</td>
                        </tr>
                      ))
                    ) : (
                      <>
                        <tr>
                          <td>Category</td>
                          <td>{product.category?.name || 'N/A'}</td>
                        </tr>
                        <tr>
                          <td>Brand</td>
                          <td>{product.brand || 'VocoMart'}</td>
                        </tr>
                        <tr>
                          <td>Origin</td>
                          <td>Imported</td>
                        </tr>
                        <tr>
                          <td>Warranty</td>
                          <td>1 Year Supplier Warranty</td>
                        </tr>
                      </>
                    )}
                  </tbody>
                </SpecTable>
              )}

              {activeTab === 'shipping' && (
                <div style={{ fontSize: '14px', lineHeight: '1.6', color: '#4A4A5A' }}>
                  <h4 style={{ fontWeight: '750', margin: '0 0 10px' }}>Fast Delivery Nationwide</h4>
                  <p style={{ margin: '0 0 20px' }}>We deliver orders across Pakistan within 3 to 5 business days. Shipping rates depend on weight and destination cities, but shipping is completely waived on purchases exceeding Rs. 2,000.</p>
                  
                  <h4 style={{ fontWeight: '750', margin: '0 0 10px' }}>7-Day Returns Policy</h4>
                  <p style={{ margin: 0 }}>VocoMart offers a hassle-free 7-day return policy. If you receive a damaged, defective, or incorrect product, you can request a return directly from your profile page. Review approval requires attaching proof photos/videos.</p>
                </div>
              )}

              {activeTab === 'reviews' && (
                <div>
                  {/* Reviews Summary Stats */}
                  <RatingsSummaryBox>
                    <AvgRatingCol>
                      <LargeRatingNumber>{rating.toFixed(1)}</LargeRatingNumber>
                      <ReviewStarRating count={Math.round(rating)} size={18} />
                      <span style={{ fontSize: '13px', color: '#8A8A8A', fontWeight: '600' }}>Product Rating</span>
                    </AvgRatingCol>

                    <StarBarsGrid>
                      {[5, 4, 3, 2, 1].map((stars) => {
                        const count = reviewStats[stars] || 0;
                        const pct = reviewStats.total > 0 ? Math.round((count / reviewStats.total) * 100) : 0;
                        return (
                          <StarBarRow key={stars}>
                            <span style={{ width: '32px' }}>{stars} ★</span>
                            <BarTrack>
                              <BarFill width={pct} />
                            </BarTrack>
                            <BarCountText>{count}</BarCountText>
                          </StarBarRow>
                        );
                      })}
                    </StarBarsGrid>
                  </RatingsSummaryBox>

                  {/* Star rating selectors */}
                  <ReviewFiltersList>
                    <ReviewFilterBtn
                      active={reviewFilter === 'All'}
                      onClick={() => setReviewFilter('All')}
                    >
                      All ({numReviews})
                    </ReviewFilterBtn>
                    {[5, 4, 3, 2, 1].map((stars) => (
                      <ReviewFilterBtn
                        key={stars}
                        active={reviewFilter === String(stars)}
                        onClick={() => setReviewFilter(String(stars))}
                      >
                        {stars} Star ({reviewStats[stars] || 0})
                      </ReviewFilterBtn>
                    ))}
                  </ReviewFiltersList>

                  {/* Submission form for eligible verified buyers */}
                  {userInfo && eligibility.checked && eligibility.eligible && (
                    <div style={{ border: '1px solid rgba(26,26,46,0.1)', borderRadius: '8px', padding: '20px', marginBottom: '32px' }}>
                      <h4 style={{ margin: '0 0 14px', fontSize: '14px', fontWeight: '800', textTransform: 'uppercase' }}>Write Customer Review</h4>
                      <form onSubmit={handleReviewSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {submitError && <div style={{ color: '#FF3B3B', fontSize: '12px', fontWeight: '600' }}>{submitError}</div>}
                        {submitSuccess && <div style={{ color: '#00B074', fontSize: '12px', fontWeight: '600' }}>Review submitted!</div>}
                        
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          <span style={{ fontSize: '13px', fontWeight: '600' }}>Rating:</span>
                          <div style={{ display: 'flex', gap: '4px' }}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <button key={star} type="button" onClick={() => setReviewRating(star)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                                <Star size={20} style={{ fill: star <= reviewRating ? '#FFD700' : 'transparent', stroke: star <= reviewRating ? '#FFD700' : 'rgba(26,26,46,0.2)' }} />
                              </button>
                            ))}
                          </div>
                        </div>

                        <textarea
                          placeholder="Tell us what you like or dislike about the product..."
                          value={reviewComment}
                          onChange={(e) => setReviewComment(e.target.value)}
                          rows="3"
                          style={{ padding: '10px', borderRadius: '6px', border: '1px solid rgba(26,26,46,0.15)', outline: 'none', fontFamily: 'inherit', fontSize: '13px' }}
                          required
                        />

                        <div>
                          <label htmlFor="review-photo-upload" style={{ backgroundColor: '#F8F9FA', border: '1px solid rgba(26,26,46,0.12)', padding: '6px 12px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', cursor: 'pointer', display: 'inline-block' }}>
                            Attach photo proof
                          </label>
                          <input type="file" id="review-photo-upload" accept="image/*" onChange={handleMediaUpload} style={{ display: 'none' }} />
                          {mediaUrl && <span style={{ fontSize: '12px', color: '#00B074', marginLeft: '10px' }}>✓ Image uploaded</span>}
                        </div>

                        <button type="submit" disabled={submittingReview || uploadingMedia} style={{ backgroundColor: '#F85606', color: '#FFFFFF', border: 'none', fontWeight: '750', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer', width: 'fit-content' }}>
                          Submit Review
                        </button>
                      </form>
                    </div>
                  )}

                  {/* Reviews list */}
                  <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {filteredReviews.length === 0 ? (
                      <div style={{ padding: '30px 0', color: '#8A8A8A', fontSize: '13px', fontStyle: 'italic' }}>
                        No reviews found matching the filter criteria.
                      </div>
                    ) : (
                      filteredReviews.map((rev, idx) => (
                        <ReviewCard key={idx}>
                          <ReviewHeader>
                            <ReviewUser>
                              <ReviewAvatar>{(rev.name || 'U')[0].toUpperCase()}</ReviewAvatar>
                              <div>
                                <span style={{ fontSize: '13px', fontWeight: '700' }}>{rev.name}</span>
                                <VerifiedBadge>Verified Buyer</VerifiedBadge>
                              </div>
                            </ReviewUser>
                            <ReviewDate>{new Date(rev.createdAt || Date.now()).toLocaleDateString()}</ReviewDate>
                          </ReviewHeader>
                          
                          <ReviewStarRating count={rev.rating || 5} />
                          <p style={{ margin: '6px 0 0', fontSize: '13px', color: '#4A4A5A', lineHeight: '1.5' }}>
                            {rev.comment}
                          </p>
                          {rev.mediaUrl && (
                            <img src={rev.mediaUrl} alt="buyer-review" style={{ width: '120px', height: '120px', objectFit: 'cover', borderRadius: '6px', border: '1px solid rgba(26,26,46,0.1)', marginTop: '8px' }} />
                          )}
                        </ReviewCard>
                      ))
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </TabsSection>

        {/* RELATED PRODUCTS */}
        {relatedProducts.length > 0 && (
          <RelatedCarouselSection>
            <SectionTitle>You May Also Like</SectionTitle>
            <RelatedList>
              {relatedProducts.map((p) => (
                <RelatedCardOuter key={p._id}>
                  <RelatedCard
                    product={p}
                    wishlist={wishlist}
                    toggleWishlist={toggleWishlist}
                    onAddToCart={handleAddToCart}
                  />
                </RelatedCardOuter>
              ))}
            </RelatedList>
          </RelatedCarouselSection>
        )}
      </ContentWrapper>
    </DetailsContainer>
  );
};

export default ProductDetails;