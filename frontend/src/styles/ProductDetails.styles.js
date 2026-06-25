// File: frontend/src/styles/ProductDetails.styles.js
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';

// ==========================================
// LAYOUT
// ==========================================

export const DetailsContainer = styled.div`
  background-color: #F8F9FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1A1A2E;
  padding: 40px 0 80px;
`;

export const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  
  @media (max-width: 768px) {
    padding: 0 16px;
  }
`;

export const BackLink = styled(Link)`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
  color: #8A8A8A;
  text-decoration: none;
  margin-bottom: 24px;
  transition: color 0.2s ease;
  width: fit-content;
  
  &:hover {
    color: #F85606;
  }
`;

export const TwoColumnGrid = styled.div`
  display: grid;
  grid-template-columns: 55% 45%;
  gap: 40px;
  margin-bottom: 60px;
  align-items: start;
  
  @media (max-width: 992px) {
    grid-template-columns: 1fr;
    gap: 32px;
  }
`;

// ==========================================
// IMAGE GALLERY + ZOOM
// ==========================================

export const GalleryContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  position: relative;
`;

export const MainImageContainer = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26, 26, 46, 0.08);
  border-radius: 12px;
  height: 500px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
  cursor: crosshair;
  box-shadow: 0 4px 15px rgba(26, 26, 46, 0.03);

  @media (max-width: 480px) {
    height: 320px;
  }
`;

export const MainImage = styled.img`
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  padding: 24px;
  box-sizing: border-box;
  pointer-events: none;
`;

// Inline magnifier overlay — fills the container on hover showing zoomed area at cursor
export const MagnifierOverlay = styled.div`
  position: absolute;
  inset: 0;
  background-image: url(${props => props.$img});
  background-repeat: no-repeat;
  background-size: ${props => props.$zoom || 250}%;
  background-position: ${props => props.$x}% ${props => props.$y}%;
  opacity: ${props => props.$visible ? 1 : 0};
  pointer-events: none;
  z-index: 10;
  border-radius: 12px;
  transition: opacity 0.15s ease;
`;

export const ThumbnailStrip = styled.div`
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 4px 0;
  
  &::-webkit-scrollbar {
    height: 4px;
  }
  &::-webkit-scrollbar-thumb {
    background-color: rgba(26,26,46,0.15);
    border-radius: 2px;
  }
`;

export const ThumbnailButton = styled.button`
  width: 72px;
  height: 72px;
  border-radius: 6px;
  border: 2px solid ${props => props.selected ? '#F85606' : 'rgba(26,26,46,0.08)'};
  background-color: #FFFFFF;
  overflow: hidden;
  padding: 4px;
  cursor: pointer;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    border-color: #F85606;
  }
  
  img {
    max-width: 100%;
    max-height: 100%;
    object-fit: contain;
  }
`;

// ==========================================
// LIGHTBOX
// ==========================================

export const LightboxBackdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  background-color: rgba(26, 26, 46, 0.95);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const LightboxContent = styled.div`
  position: relative;
  width: 90%;
  max-width: 800px;
  height: 80%;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const LightboxImage = styled.img`
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
`;

export const LightboxClose = styled.button`
  position: absolute;
  top: -40px;
  right: 0;
  background: transparent;
  border: none;
  color: #FFFFFF;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 4px;
  font-weight: 700;
  
  &:hover {
    color: #F85606;
  }
`;

export const LightboxArrow = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(255, 255, 255, 0.1);
  color: #FFFFFF;
  border: none;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #F85606;
  }
  
  &.left { left: -60px; }
  &.right { right: -60px; }

  @media (max-width: 992px) {
    &.left { left: 10px; }
    &.right { right: 10px; }
  }
`;

// ==========================================
// BUY BOX (Right Column)
// ==========================================

export const BuyBox = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26, 26, 46, 0.08);
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 15px rgba(26, 26, 46, 0.03);
  display: flex;
  flex-direction: column;
  gap: 20px;
  text-align: left;
  box-sizing: border-box;
  
  @media (min-width: 992px) {
    position: sticky;
    top: 130px;
  }
`;

export const Title = styled.h1`
  font-size: 24px;
  font-weight: 850;
  margin: 0;
  line-height: 1.25;
  color: #1A1A2E;
`;

export const BrandRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  color: #8A8A8A;
  
  a {
    color: #F85606;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

export const RatingSummary = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
`;

export const PriceBox = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  padding: 16px;
  background-color: #F8F9FA;
  border-radius: 8px;
`;

export const BigPrice = styled.span`
  font-size: 32px;
  font-weight: 850;
  color: #F85606;
`;

export const OriginalPriceText = styled.span`
  font-size: 16px;
  color: #8A8A8A;
  text-decoration: line-through;
`;

export const DiscountBadge = styled.span`
  background-color: #00B074;
  color: #FFFFFF;
  font-size: 11px;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 4px;
  text-transform: uppercase;
`;

export const StockBadge = styled.span`
  background-color: ${props => props.inStock ? '#E8F8F2' : '#FFEBEB'};
  color: ${props => props.inStock ? '#00B074' : '#FF3B3B'};
  font-size: 12px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 20px;
  width: fit-content;
`;

// ==========================================
// VARIANT SWATCHES
// ==========================================

export const VariantGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const VariantLabel = styled.span`
  font-size: 13px;
  font-weight: 700;
  color: #1A1A2E;
  text-transform: uppercase;
  
  span {
    color: #F85606;
  }
`;

export const ColorSwatchesRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`;

export const ColorCircle = styled.button`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: ${props => props.colorCode};
  border: 2px solid ${props => props.selected ? '#F85606' : 'rgba(26,26,46,0.12)'};
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: inset 0 2px 4px rgba(0,0,0,0.06);
  
  &:hover {
    transform: scale(1.05);
  }
`;

export const SwatchCheckMark = styled(Check)`
  color: ${props => props.dark ? '#FFFFFF' : '#1A1A2E'};
  width: 14px;
  height: 14px;
`;

export const SizePillsRow = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
`;

export const SizePillButton = styled.button`
  background-color: ${props => props.selected ? '#FFFFFF' : '#F8F9FA'};
  color: ${props => props.selected ? '#F85606' : '#1A1A2E'};
  border: 1.5px solid ${props => props.selected ? '#F85606' : 'rgba(26,26,46,0.08)'};
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #F85606;
    color: #F85606;
  }
`;

// ==========================================
// STEPPER & ACTIONS
// ==========================================

export const QtyRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
`;

export const StepperContainer = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid rgba(26,26,46,0.15);
  border-radius: 6px;
  background-color: #FFFFFF;
  overflow: hidden;
  width: fit-content;
`;

export const StepperBtn = styled.button`
  background: transparent;
  border: none;
  color: #1A1A2E;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover:not(:disabled) {
    background-color: #F8F9FA;
  }
  
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

export const StepperInput = styled.span`
  font-size: 14px;
  font-weight: 700;
  width: 44px;
  text-align: center;
`;

export const ActionsGroup = styled.div`
  display: flex;
  gap: 12px;
  margin-top: 10px;
`;

export const CartAddBtn = styled.button`
  flex: 1;
  background-color: #F85606;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 14px 20px;
  font-size: 15px;
  font-weight: 750;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: background-color 0.2s ease;
  
  &:hover:not(:disabled) {
    background-color: #d94200;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const BuyNowBtn = styled.button`
  flex: 1;
  background-color: transparent;
  color: #1A1A2E;
  border: 2px solid #1A1A2E;
  border-radius: 6px;
  padding: 14px 20px;
  font-size: 15px;
  font-weight: 750;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: all 0.2s ease;
  
  &:hover:not(:disabled) {
    background-color: #1A1A2E;
    color: #FFFFFF;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const DeliveryRow = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #8A8A8A;
  font-weight: 600;
  margin-top: 4px;
`;

export const SellerCard = styled.div`
  border-top: 1px solid rgba(26,26,46,0.08);
  padding-top: 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
`;

export const SellerInfo = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
`;

export const SellerAvatar = styled.div`
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background-color: #1A1A2E;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 12px;
  font-weight: 700;
`;

export const SellerName = styled.span`
  font-size: 13px;
  font-weight: 700;
  color: #1A1A2E;
`;

export const SellerLink = styled(Link)`
  font-size: 11px;
  font-weight: 750;
  text-transform: uppercase;
  color: #F85606;
  text-decoration: none;
  
  &:hover {
    text-decoration: underline;
  }
`;

// ==========================================
// TABS SECTION
// ==========================================

export const TabsSection = styled.section`
  margin-top: 40px;
  background-color: #FFFFFF;
  border-radius: 12px;
  border: 1px solid rgba(26,26,46,0.08);
  box-shadow: 0 4px 15px rgba(26, 26, 46, 0.03);
  overflow: hidden;
  padding: 30px;
`;

export const TabHeadingsList = styled.div`
  display: flex;
  gap: 24px;
  border-bottom: 1.5px solid rgba(26,26,46,0.08);
  margin-bottom: 24px;
  overflow-x: auto;
  scrollbar-width: none;
  
  &::-webkit-scrollbar {
    display: none;
  }
`;

export const TabTitleBtn = styled.button`
  background: transparent;
  border: none;
  font-size: 15px;
  font-weight: 700;
  color: ${props => props.active ? '#F85606' : '#8A8A8A'};
  padding: 12px 4px;
  cursor: pointer;
  position: relative;
  white-space: nowrap;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -1.5px;
    left: 0;
    right: 0;
    height: 3px;
    background-color: #F85606;
    transform: scaleX(${props => props.active ? 1 : 0});
    transition: transform 0.2s ease;
  }
`;

export const SpecTable = styled.table`
  width: 100%;
  border-collapse: collapse;
  margin-top: 12px;
  
  tr {
    border-bottom: 1px solid rgba(26,26,46,0.06);
    
    &:nth-child(even) {
      background-color: #F8F9FA;
    }
  }
  
  td {
    padding: 12px 16px;
    font-size: 13px;
    
    &:first-child {
      font-weight: 700;
      color: #8A8A8A;
      width: 25%;
    }
    
    &:last-child {
      font-weight: 600;
      color: #1A1A2E;
    }
  }
`;

// ==========================================
// REVIEWS
// ==========================================

export const RatingsSummaryBox = styled.div`
  display: flex;
  gap: 40px;
  background-color: #F8F9FA;
  border-radius: 8px;
  padding: 24px;
  align-items: center;
  margin-bottom: 30px;
  
  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
  }
`;

export const AvgRatingCol = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 6px;
  
  @media (max-width: 768px) {
    align-items: flex-start;
    text-align: left;
  }
`;

export const LargeRatingNumber = styled.span`
  font-size: 48px;
  font-weight: 850;
  color: #1A1A2E;
  line-height: 1;
`;

export const StarBarsGrid = styled.div`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
`;

export const StarBarRow = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 12px;
  font-weight: 600;
  color: #1A1A2E;
  width: 100%;
`;

export const BarTrack = styled.div`
  flex-grow: 1;
  height: 8px;
  background-color: #E2E8F0;
  border-radius: 4px;
  overflow: hidden;
`;

export const BarFill = styled.div`
  height: 100%;
  background-color: #F85606;
  width: ${props => props.width}%;
`;

export const BarCountText = styled.span`
  width: 30px;
  text-align: right;
  color: #8A8A8A;
`;

export const ReviewFiltersList = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 24px;
  border-bottom: 1px solid rgba(26,26,46,0.06);
  padding-bottom: 16px;
`;

export const ReviewFilterBtn = styled.button`
  background-color: ${props => props.active ? 'rgba(248, 86, 6, 0.08)' : '#FFFFFF'};
  color: ${props => props.active ? '#F85606' : '#1A1A2E'};
  border: 1px solid ${props => props.active ? '#F85606' : 'rgba(26,26,46,0.08)'};
  border-radius: 20px;
  padding: 6px 16px;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  
  &:hover {
    border-color: #F85606;
    color: #F85606;
  }
`;

export const ReviewCard = styled.div`
  border-bottom: 1px solid rgba(26,26,46,0.06);
  padding: 20px 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
  text-align: left;
  
  &:last-child {
    border-bottom: none;
  }
`;

export const ReviewHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

export const ReviewUser = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

export const ReviewAvatar = styled.div`
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background-color: #F85606;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
`;

export const VerifiedBadge = styled.span`
  font-size: 10px;
  font-weight: 800;
  color: #00B074;
  text-transform: uppercase;
  margin-left: 6px;
`;

export const ReviewDate = styled.span`
  font-size: 11px;
  color: #8A8A8A;
`;

// ==========================================
// RELATED PRODUCTS SECTION
// ==========================================

export const SectionTitle = styled.h2`
  font-size: 24px;
  font-weight: 850;
  margin: 0 0 24px;
  position: relative;
  text-align: left;
  display: flex;
  align-items: center;

  &::after {
    content: '';
    position: absolute;
    bottom: -6px;
    left: 0;
    width: 60px;
    height: 3px;
    background-color: #F85606;
  }
`;

export const RelatedCarouselSection = styled.section`
  margin-top: 60px;
`;

export const RelatedList = styled.div`
  display: flex;
  gap: 20px;
  overflow-x: auto;
  padding: 10px 0;
  scrollbar-width: none;
  
  &::-webkit-scrollbar {
    display: none;
  }
`;

export const RelatedCardOuter = styled.div`
  width: 220px;
  flex-shrink: 0;
`;

export const CardWrapper = styled(motion.div)`
  background-color: #FFFFFF;
  border-radius: 12px;
  border: 1px solid rgba(26, 26, 46, 0.08);
  box-shadow: 0 4px 15px rgba(26, 26, 46, 0.03);
  padding: 16px;
  position: relative;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
`;

export const WishlistHeartButton = styled(motion.button)`
  position: absolute;
  top: 12px;
  right: 12px;
  background: #FFFFFF;
  border: 1px solid rgba(26, 26, 46, 0.08);
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
  width: 32px;
  height: 32px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 10;
  color: ${props => props.filled ? '#FF3B3B' : '#8A8A8A'};
`;

export const CardImageLink = styled(Link)`
  display: block;
  width: 100%;
  aspect-ratio: 1;
  background-color: #F8F9FA;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 12px;
  position: relative;
`;

export const CardImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 12px;
  box-sizing: border-box;
`;

export const CardBrand = styled.span`
  font-size: 11px;
  color: #8A8A8A;
  text-transform: uppercase;
  font-weight: 700;
  margin-bottom: 4px;
  text-align: left;
`;

export const CardName = styled(Link)`
  font-size: 14px;
  font-weight: 600;
  color: #1A1A2E;
  margin: 0 0 6px;
  text-decoration: none;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
  height: 38px;
  line-height: 1.35;
  text-align: left;
  
  &:hover {
    color: #F85606;
  }
`;

export const RatingRow = styled.div`
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
`;

export const StarContainer = styled.div`
  display: flex;
  gap: 1px;
`;

export const ReviewCountText = styled.span`
  font-size: 11px;
  color: #8A8A8A;
`;

export const CostRow = styled.div`
  display: flex;
  align-items: baseline;
  gap: 8px;
  margin-bottom: 14px;
`;

export const PriceText = styled.span`
  color: #F85606;
  font-size: 18px;
  font-weight: 850;
`;

export const StruckPriceText = styled.span`
  color: #8A8A8A;
  font-size: 13px;
  text-decoration: line-through;
`;

export const AddToCartBtn = styled.button`
  width: 100%;
  background-color: #F85606;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 10px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: auto;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #d94200;
  }
`;
