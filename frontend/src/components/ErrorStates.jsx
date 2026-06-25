import React from 'react';
import styled from 'styled-components';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShoppingBag, Heart, Search, AlertCircle, Home } from 'lucide-react';

// ==========================================
// STYLED COMPONENTS FOR ERROR & EMPTY STATES
// ==========================================

const CenteredContainer = styled(motion.div)`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 80px 24px;
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  box-shadow: 0 4px 15px rgba(26,26,46,0.03);
  max-width: 500px;
  margin: 40px auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1A1A2E;
  box-sizing: border-box;
`;

const IconCircle = styled.div`
  width: 90px;
  height: 90px;
  border-radius: 50%;
  background-color: #F8F9FA;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #F85606;
  margin-bottom: 24px;
  box-shadow: 0 4px 12px rgba(26,26,46,0.02);
`;

const Heading = styled.h2`
  font-size: 20px;
  font-weight: 850;
  margin: 0 0 8px;
`;

const Subtext = styled.p`
  font-size: 14px;
  color: #8A8A8A;
  margin: 0 0 24px;
  line-height: 1.45;
  max-width: 360px;
`;

const ActionBtn = styled(Link)`
  background-color: #F85606;
  color: #FFFFFF;
  font-size: 14px;
  font-weight: 700;
  padding: 12px 28px;
  border-radius: 6px;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: background-color 0.2s ease;
  box-shadow: 0 4px 12px rgba(248, 86, 6, 0.2);
  
  &:hover {
    background-color: #d94200;
  }
`;

// Motion Animation config
const animConfig = {
  initial: { opacity: 0, y: 15 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: 'easeOut' }
};

// ==========================================
// EXPORTED COMPONENT: EmptyCart
// ==========================================
export const EmptyCart = () => {
  return (
    <CenteredContainer {...animConfig}>
      <IconCircle>
        <ShoppingBag size={40} />
      </IconCircle>
      <Heading>Your cart is empty</Heading>
      <Subtext>
        Looks like you haven't added any products to your cart. Explore our marketplace to find premium items!
      </Subtext>
      <ActionBtn to="/">
        <span>Start Shopping</span>
      </ActionBtn>
    </CenteredContainer>
  );
};

// ==========================================
// EXPORTED COMPONENT: EmptyWishlist
// ==========================================
export const EmptyWishlist = () => {
  return (
    <CenteredContainer {...animConfig}>
      <IconCircle style={{ color: '#FF3B3B', backgroundColor: '#FFF0F0' }}>
        <Heart size={40} style={{ fill: '#FF3B3B' }} />
      </IconCircle>
      <Heading>Your wishlist is empty</Heading>
      <Subtext>
        Save items that you like to your wishlist so you can quickly find them later and add them to your cart.
      </Subtext>
      <ActionBtn to="/">
        <span>Discover Products</span>
      </ActionBtn>
    </CenteredContainer>
  );
};

// ==========================================
// EXPORTED COMPONENT: NoSearchResults
// ==========================================
export const NoSearchResults = ({ query }) => {
  return (
    <CenteredContainer {...animConfig}>
      <IconCircle style={{ color: '#1A1A2E' }}>
        <Search size={40} />
      </IconCircle>
      <Heading>No results found</Heading>
      <Subtext>
        We couldn't find any products matching {query ? <strong>"{query}"</strong> : 'your filters'}. Try searching for another term.
      </Subtext>
      <ActionBtn to="/">
        <span>Shop All Products</span>
      </ActionBtn>
    </CenteredContainer>
  );
};

// ==========================================
// EXPORTED COMPONENT: NotFound404
// ==========================================
export const NotFound404 = () => {
  return (
    <CenteredContainer {...animConfig}>
      <IconCircle style={{ color: '#FF3B3B' }}>
        <AlertCircle size={40} />
      </IconCircle>
      <Heading>404 - Page Not Found</Heading>
      <Subtext>
        The page you are looking for does not exist, has been removed, or has had its address changed.
      </Subtext>
      <ActionBtn to="/">
        <Home size={16} />
        <span>Go Back Home</span>
      </ActionBtn>
    </CenteredContainer>
  );
};
