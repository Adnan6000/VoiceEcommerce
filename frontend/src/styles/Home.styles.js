// File: frontend/src/styles/Home.styles.js
import styled, { keyframes } from 'styled-components';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export const HomeContainer = styled.div`
  background-color: #F8F9FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1A1A2E;
  padding-bottom: 60px;
`;

export const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  
  @media (max-width: 768px) {
    padding: 0 16px;
  }
`;

// 1. HERO SLIDER STYLES
export const HeroSection = styled.section`
  position: relative;
  height: 480px;
  background-color: #1A1A2E;
  overflow: hidden;
  margin-bottom: 40px;

  @media (max-width: 768px) {
    height: 260px;
  }
`;

export const SlideContainer = styled(motion.div)`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
`;

export const DarkOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: linear-gradient(to right, rgba(0, 0, 0, 0.75) 0%, rgba(0, 0, 0, 0.15) 100%);
`;

export const SlideContent = styled(ContentWrapper)`
  position: relative;
  z-index: 10;
  color: #FFFFFF;
  text-align: left;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
  width: 100%;
`;

export const SlideTitle = styled.h1`
  font-size: 42px;
  font-weight: 850;
  margin: 0 0 12px;
  max-width: 600px;
  line-height: 1.15;
  color: #FFFFFF;

  @media (max-width: 768px) {
    font-size: 24px;
    max-width: 80%;
  }
`;

export const SlideSubtitle = styled.p`
  font-size: 18px;
  font-weight: 500;
  margin: 0 0 24px;
  color: #E2E8F0;
  max-width: 500px;
  line-height: 1.4;

  @media (max-width: 768px) {
    font-size: 12px;
    margin: 0 0 14px;
  }
`;

export const HeroButton = styled(Link)`
  background-color: #F85606;
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 700;
  padding: 12px 28px;
  border-radius: 6px;
  text-decoration: none;
  width: fit-content;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #d94200;
  }

  @media (max-width: 768px) {
    padding: 8px 16px;
    font-size: 11px;
  }
`;

export const SlideArrow = styled.button`
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  background-color: rgba(26, 26, 46, 0.4);
  color: #FFFFFF;
  border: none;
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 20;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: #F85606;
  }

  &.left { left: 24px; }
  &.right { right: 24px; }

  @media (max-width: 768px) {
    width: 32px;
    height: 32px;
    &.left { left: 8px; }
    &.right { right: 8px; }
  }
`;

export const DotIndicatorContainer = styled.div`
  position: absolute;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  gap: 8px;
  z-index: 20;
`;

export const SliderDot = styled.button`
  background-color: ${props => props.active ? '#F85606' : 'rgba(255, 255, 255, 0.4)'};
  width: ${props => props.active ? '24px' : '8px'};
  height: 8px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
`;

// 2. CATEGORY PILL STRIP STYLES
export const CategoryStripSection = styled.section`
  margin-bottom: 40px;
`;

export const ScrollablePillRow = styled.div`
  display: flex;
  gap: 12px;
  overflow-x: auto;
  padding: 4px 0;
  scrollbar-width: none; /* Firefox */
  
  &::-webkit-scrollbar {
    display: none; /* Chrome/Safari */
  }
`;

export const CategoryPillButton = styled.button`
  background-color: ${props => props.active ? '#F85606' : '#FFFFFF'};
  color: ${props => props.active ? '#FFFFFF' : '#1A1A2E'};
  border: 1px solid ${props => props.active ? '#F85606' : 'rgba(26, 26, 46, 0.12)'};
  border-radius: 20px;
  padding: 8px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  white-space: nowrap;
  box-shadow: 0 2px 6px rgba(26, 26, 46, 0.03);
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #F85606;
    color: ${props => props.active ? '#FFFFFF' : '#F85606'};
  }
`;

// 3. FLASH SALE STYLES
export const FlashSaleSection = styled.section`
  background-color: #FFFFFF;
  border-radius: 12px;
  border: 1px solid rgba(26, 26, 46, 0.08);
  box-shadow: 0 4px 15px rgba(26, 26, 46, 0.04);
  overflow: hidden;
  margin-bottom: 40px;
`;

export const FlashHeader = styled.div`
  background-color: #F85606;
  color: #FFFFFF;
  padding: 12px 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  
  @media (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
`;

export const FlashTitle = styled.div`
  font-size: 18px;
  font-weight: 800;
  display: flex;
  align-items: center;
  gap: 6px;
`;

export const FlashCountdown = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 700;
`;

export const TimerBox = styled.span`
  background-color: #1A1A2E;
  color: #FFFFFF;
  padding: 4px 6px;
  border-radius: 4px;
  font-family: monospace;
  font-size: 14px;
`;

export const FlashItemsRow = styled.div`
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding: 20px;
  scrollbar-width: none;
  
  &::-webkit-scrollbar {
    display: none;
  }
`;

export const FlashCard = styled.div`
  width: 160px;
  flex-shrink: 0;
  position: relative;
  text-decoration: none;
  color: inherit;
  display: flex;
  flex-direction: column;
`;

export const FlashCardImageLink = styled(Link)`
  display: block;
  width: 100%;
  height: 160px;
  border-radius: 8px;
  background-color: #F8F9FA;
  overflow: hidden;
  border: 1px solid rgba(26, 26, 46, 0.05);
  margin-bottom: 8px;
  position: relative;
`;

export const FlashCardImage = styled.img`
  width: 100%;
  height: 100%;
  object-fit: contain;
  padding: 8px;
  box-sizing: border-box;
`;

export const FlashDiscountBadge = styled.span`
  position: absolute;
  top: 6px;
  left: 6px;
  background-color: #FF3B3B;
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 800;
  padding: 2px 6px;
  border-radius: 4px;
  z-index: 5;
`;

export const FlashCardName = styled.h4`
  font-size: 12px;
  font-weight: 600;
  margin: 0 0 4px;
  color: #1A1A2E;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  
  &:hover {
    color: #F85606;
  }
`;

export const FlashPriceGroup = styled.div`
  display: flex;
  align-items: baseline;
  gap: 6px;
  margin-top: auto;
`;

export const FlashSalePrice = styled.span`
  color: #F85606;
  font-size: 14px;
  font-weight: 800;
`;

export const FlashOriginalPrice = styled.span`
  color: #8A8A8A;
  font-size: 11px;
  text-decoration: line-through;
`;

// 4. DUAL PROMO AD GRID STYLES
export const PromoGrid = styled.section`
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 20px;
  margin-bottom: 40px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const RightPromoColumn = styled.div`
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

export const PromoBanner = styled(motion.div)`
  border-radius: 16px;
  overflow: hidden;
  height: ${props => props.large ? '380px' : '180px'};
  background: ${props => props.gradient};
  position: relative;
  display: flex;
  align-items: center;
  padding: 40px;
  color: #FFFFFF;
  box-sizing: border-box;

  @media (max-width: 480px) {
    height: 180px;
    padding: 20px;
  }
`;

export const PromoImage = styled.img`
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  opacity: 0.45;
  z-index: 1;
`;

export const PromoContent = styled.div`
  position: relative;
  z-index: 5;
  max-width: ${props => props.large ? '320px' : '220px'};
  text-align: left;
`;

export const PromoTag = styled.span`
  background-color: #F85606;
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 800;
  padding: 4px 8px;
  border-radius: 4px;
  text-transform: uppercase;
  margin-bottom: 12px;
  display: inline-block;
`;

export const PromoHeading = styled.h3`
  font-size: ${props => props.large ? '28px' : '18px'};
  font-weight: 850;
  margin: 0 0 12px;
  line-height: 1.2;
`;

export const PromoButton = styled(Link)`
  background-color: ${props => props.accent ? '#F85606' : '#FFFFFF'};
  color: ${props => props.accent ? '#FFFFFF' : '#1A1A2E'};
  font-size: 12px;
  font-weight: 700;
  padding: 8px 16px;
  border-radius: 4px;
  text-decoration: none;
  display: inline-block;
  transition: all 0.2s ease;
  
  &:hover {
    opacity: 0.9;
  }
`;

// 5. FEATURED PRODUCTS GRID STYLES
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

export const ProductGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 40px;
  
  @media (max-width: 992px) {
    grid-template-columns: repeat(3, 1fr);
  }
  @media (max-width: 768px) {
    grid-template-columns: repeat(2, 1fr);
  }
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

export const QuickViewOverlay = styled.div`
  position: absolute;
  inset: 0;
  background: rgba(26, 26, 46, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.25s ease;
  
  ${CardImageLink}:hover & {
    opacity: 1;
  }
`;

export const QuickViewBadge = styled.div`
  background: #FFFFFF;
  color: #1A1A2E;
  font-size: 11px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 16px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.15);
  display: flex;
  align-items: center;
  gap: 4px;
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

// Loading Skeleton Styles
const shimmer = keyframes`
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
`;

export const SkeletonCardBox = styled.div`
  background-color: #FFFFFF;
  border-radius: 12px;
  border: 1px solid rgba(26, 26, 46, 0.08);
  padding: 16px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const SkeletonShimmer = styled.div`
  background: linear-gradient(90deg, #F0F0F0 25%, #E0E0E0 50%, #F0F0F0 75%);
  background-size: 200% 100%;
  animation: ${shimmer} 1.5s infinite;
  border-radius: 4px;
`;

// 6. BRAND SHOWCASE STYLES
export const BrandSection = styled.section`
  margin-bottom: 40px;
  text-align: center;
`;

export const MarqueeContainer = styled.div`
  width: 100%;
  overflow: hidden;
  background-color: #FFFFFF;
  border: 1px solid rgba(26, 26, 46, 0.08);
  border-radius: 12px;
  padding: 20px 0;
  box-shadow: 0 4px 15px rgba(26, 26, 46, 0.03);
`;

const scrollMarquee = keyframes`
  0% { transform: translateX(0); }
  100% { transform: translateX(-50%); }
`;

export const MarqueeRow = styled.div`
  display: flex;
  width: max-content;
  animation: ${scrollMarquee} 30s linear infinite;
  
  &:hover {
    animation-play-state: paused;
  }
`;

export const BrandLogoBox = styled.div`
  width: 140px;
  height: 60px;
  background-color: #FFFFFF;
  border: 1px solid rgba(26, 26, 46, 0.08);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 12px;
  font-weight: 800;
  font-size: 14px;
  color: #1A1A2E;
  letter-spacing: 0.5px;
  cursor: pointer;
  filter: grayscale(100%) opacity(0.5);
  transition: all 0.3s ease;
  
  &:hover {
    filter: none;
    border-color: #F85606;
    color: #F85606;
    box-shadow: 0 4px 12px rgba(248, 86, 6, 0.15);
  }
`;

// 7. CURATED COLLECTIONS STYLES
export const CuratedSection = styled.section`
  margin-bottom: 40px;
`;

export const TabList = styled.div`
  display: flex;
  gap: 16px;
  border-bottom: 1px solid rgba(26, 26, 46, 0.1);
  margin-bottom: 24px;
`;

export const TabButton = styled.button`
  background: transparent;
  border: none;
  font-size: 16px;
  font-weight: 700;
  color: ${props => props.active ? '#F85606' : '#8A8A8A'};
  padding: 10px 4px;
  cursor: pointer;
  position: relative;
  display: flex;
  align-items: center;
  gap: 6px;
  
  &::after {
    content: '';
    position: absolute;
    bottom: -1px;
    left: 0;
    right: 0;
    height: 3px;
    background-color: #F85606;
    transform: scaleX(${props => props.active ? 1 : 0});
    transition: transform 0.25s ease;
  }
`;

export const CuratedContentWrapper = styled.div`
  position: relative;
  overflow: hidden;
  min-height: 320px;
`;

// 8. SEARCH RESULTS OVERLAY STYLES
export const SearchOverlayContainer = styled.div`
  display: grid;
  grid-template-columns: 240px 1fr;
  gap: 24px;
  align-items: start;
  text-align: left;
  margin-top: 24px;
  
  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

export const FilterSidebar = styled.aside`
  background: #FFFFFF;
  border: 1px solid rgba(26, 26, 46, 0.08);
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 15px rgba(26, 26, 46, 0.03);
  display: flex;
  flex-direction: column;
  gap: 24px;
  position: sticky;
  top: 130px;
  box-sizing: border-box;
`;

export const FilterPanel = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const FilterHeading = styled.h3`
  font-size: 14px;
  font-weight: 800;
  color: #1A1A2E;
  margin: 0;
  border-bottom: 1.5px solid rgba(26, 26, 46, 0.08);
  padding-bottom: 6px;
  text-transform: uppercase;
`;

export const CheckboxLabel = styled.label`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 550;
  color: #4A4A5A;
  cursor: pointer;
  
  input {
    accent-color: #F85606;
    width: 16px;
    height: 16px;
  }
`;

export const PriceRangeSlider = styled.input`
  width: 100%;
  accent-color: #F85606;
  margin-top: 8px;
  cursor: pointer;
`;

export const PriceIndicator = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  font-weight: 600;
  color: #8A8A8A;
`;

export const StarFilterButton = styled.button`
  background: ${props => props.active ? 'rgba(248, 86, 6, 0.08)' : 'transparent'};
  border: 1px solid ${props => props.active ? '#F85606' : 'rgba(26, 26, 46, 0.08)'};
  border-radius: 6px;
  padding: 6px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  font-weight: 650;
  color: ${props => props.active ? '#F85606' : '#1A1A2E'};
  transition: all 0.2s ease;
  
  &:hover {
    border-color: #F85606;
    color: #F85606;
  }
`;

export const ToggleWrapper = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  font-weight: 600;
`;

export const ToggleSwitch = styled.button`
  width: 44px;
  height: 22px;
  border-radius: 11px;
  background-color: ${props => props.on ? '#F85606' : '#E2E8F0'};
  border: none;
  cursor: pointer;
  position: relative;
  transition: background-color 0.2s ease;
  
  &::after {
    content: '';
    position: absolute;
    top: 2px;
    left: ${props => props.on ? '24px' : '2px'};
    width: 18px;
    height: 18px;
    border-radius: 50%;
    background-color: #FFFFFF;
    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    transition: left 0.2s ease;
  }
`;

export const GridHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 20px;
  
  @media (max-width: 480px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
`;

export const ResultHeading = styled.h2`
  font-size: 18px;
  font-weight: 800;
  margin: 0;
  
  span {
    color: #F85606;
  }
`;

export const SortDropdown = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  font-weight: 600;
  
  select {
    padding: 6px 12px;
    border-radius: 6px;
    border: 1px solid rgba(26, 26, 46, 0.15);
    background: #FFFFFF;
    outline: none;
    font-family: inherit;
    cursor: pointer;
    font-weight: 550;
    
    &:focus {
      border-color: #F85606;
    }
  }
`;
