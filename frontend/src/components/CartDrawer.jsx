import React, { useState } from 'react';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, Check } from 'lucide-react';
import { removeFromCart, updateQuantity, setCoupon, clearCoupon } from '../redux/cartSlice';
import { useCartDrawer } from '../context/CartDrawerContext';
import axios from 'axios';

// ==========================================
// STYLED COMPONENTS FOR CART DRAWER
// ==========================================
// ... (rest of Styled Components remain unchanged)
// Let's replace the CartDrawer function and the imports
// Since we are replacing from line 1 to 540, we should ensure the component definition is fully correct.
// Wait! Styled components are defined in lines 10 to 365. Let's make sure we only replace the import and the component body.
// Wait, we can keep target content precise. Let's replace the imports first, and then the CartDrawer function, or replace the entire block of code up to the footer.
// Let's check: replace_file_content requires a single contiguous block of edits.
// Let's replace from line 1 to 10 first.


// ==========================================
// STYLED COMPONENTS FOR CART DRAWER
// ==========================================

const Backdrop = styled(motion.div)`
  position: fixed;
  inset: 0;
  background-color: rgba(26, 26, 46, 0.6);
  backdrop-filter: blur(4px);
  z-index: 1000;
`;

const DrawerPanel = styled(motion.div)`
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  width: 420px;
  background-color: #FFFFFF;
  box-shadow: -10px 0 30px rgba(26, 26, 46, 0.15);
  z-index: 1010;
  display: flex;
  flex-direction: column;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1A1A2E;
  box-sizing: border-box;

  @media (max-width: 480px) {
    width: 100vw;
  }
`;

const DrawerHeader = styled.div`
  padding: 20px 24px;
  border-bottom: 1px solid rgba(26, 26, 46, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

const DrawerTitle = styled.h3`
  font-size: 18px;
  font-weight: 800;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
`;

const CloseButton = styled.button`
  background: transparent;
  border: none;
  color: #1A1A2E;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  
  &:hover {
    background-color: #F8F9FA;
    color: #F85606;
  }
`;

const CartItemsList = styled.div`
  flex-grow: 1;
  overflow-y: auto;
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const CartItemCard = styled.div`
  display: flex;
  gap: 16px;
  border-bottom: 1px solid rgba(26, 26, 46, 0.05);
  padding-bottom: 16px;
  
  &:last-child {
    border-bottom: none;
    padding-bottom: 0;
  }
`;

const ItemThumbnail = styled.img`
  width: 60px;
  height: 60px;
  border-radius: 6px;
  object-fit: contain;
  background-color: #F8F9FA;
  border: 1px solid rgba(26, 26, 46, 0.08);
  padding: 4px;
  box-sizing: border-box;
  flex-shrink: 0;
`;

const ItemInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex-grow: 1;
  min-width: 0;
`;

const ItemName = styled(Link)`
  font-size: 13px;
  font-weight: 600;
  margin: 0;
  color: #1A1A2E;
  text-decoration: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  display: block;
  
  &:hover {
    color: #F85606;
  }
`;

const ItemVariantText = styled.span`
  font-size: 11px;
  color: #8A8A8A;
  font-weight: 600;
`;

const QtyPriceRow = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 4px;
`;

const Stepper = styled.div`
  display: flex;
  align-items: center;
  border: 1px solid rgba(26, 26, 46, 0.12);
  border-radius: 4px;
  background-color: #FFFFFF;
  overflow: hidden;
  height: 28px;
`;

const StepperBtn = styled.button`
  background: transparent;
  border: none;
  color: #1A1A2E;
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  
  &:hover:not(:disabled) {
    background-color: #F8F9FA;
  }
  
  &:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }
`;

const StepperValue = styled.span`
  font-size: 12px;
  font-weight: 700;
  width: 28px;
  text-align: center;
`;

const PriceText = styled.span`
  font-size: 13px;
  font-weight: 750;
  color: #1A1A2E;
`;

const TrashButton = styled.button`
  background: transparent;
  border: none;
  color: #8A8A8A;
  cursor: pointer;
  padding: 4px;
  align-self: flex-start;
  transition: color 0.2s ease;
  
  &:hover {
    color: #FF3B3B;
  }
`;

// Promo/Checkout Bottom Section
const DrawerFooter = styled.div`
  background-color: #FFFFFF;
  border-top: 1px solid rgba(26, 26, 46, 0.08);
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  box-shadow: 0 -5px 15px rgba(26, 26, 46, 0.03);
`;

const PromoBox = styled.div`
  display: flex;
  gap: 8px;
`;

const PromoInput = styled.input`
  flex-grow: 1;
  padding: 8px 12px;
  border-radius: 6px;
  border: 1px solid rgba(26, 26, 46, 0.15);
  font-size: 13px;
  outline: none;
  font-family: inherit;
  
  &:focus {
    border-color: #F85606;
  }
`;

const PromoBtn = styled.button`
  background-color: #1A1A2E;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 8px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #2e2e4f;
  }
`;

const CostRow = styled.div`
  display: flex;
  justify-content: space-between;
  font-size: 14px;
  font-weight: 550;
  color: #4A4A5A;
  
  &.total {
    font-size: 18px;
    font-weight: 800;
    color: #1A1A2E;
    margin-top: 4px;
    border-top: 1px solid rgba(26, 26, 46, 0.06);
    padding-top: 12px;
  }
  
  &.savings {
    color: #00B074;
    font-weight: 600;
  }
  
  &.shipping {
    span.free {
      color: #00B074;
      font-weight: 700;
    }
  }
`;

const CheckoutBtn = styled.button`
  width: 100%;
  background-color: #F85606;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 14px;
  font-size: 15px;
  font-weight: 750;
  cursor: pointer;
  text-align: center;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #d94200;
  }
`;

const ContinueText = styled.button`
  background: transparent;
  border: none;
  color: #8A8A8A;
  font-size: 12px;
  font-weight: 700;
  align-self: center;
  cursor: pointer;
  
  &:hover {
    color: #F85606;
    text-decoration: underline;
  }
`;

// Empty state
const EmptyContainer = styled.div`
  flex-grow: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  text-align: center;
  gap: 16px;
`;

const EmptyIconBox = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 50%;
  background-color: #F8F9FA;
  display: flex;
  align-items: center;
  justify-content: center;
  color: rgba(26, 26, 46, 0.2);
`;

const EmptyTitle = styled.h3`
  font-size: 16px;
  font-weight: 800;
  margin: 0;
`;

const EmptyText = styled.p`
  font-size: 13px;
  color: #8A8A8A;
  margin: 0;
  line-height: 1.4;
`;

const StartShoppingBtn = styled.button`
  background-color: #F85606;
  color: #FFFFFF;
  font-size: 13px;
  font-weight: 700;
  padding: 10px 24px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover {
    background-color: #d94200;
  }
`;

// ==========================================
// REACT CART DRAWER COMPONENT
// ==========================================

const CartDrawer = () => {
  const { isCartOpen, setIsCartOpen } = useCartDrawer();
  const cartItems = useSelector((state) => state.cart.cartItems);
  const coupon = useSelector((state) => state.cart.coupon);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Promo code validation states
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const handleQtyChange = (cartItemId, val) => {
    dispatch(updateQuantity({ cartItemId, quantity: Math.max(1, val) }));
  };

  const handleProceedToCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  // Calculations
  const subtotal = cartItems.reduce((acc, curr) => acc + curr.price * (curr.quantity || 1), 0);
  
  // Real-time minimum order value validation
  const isCouponValid = coupon && (!coupon.minOrderValue || subtotal >= coupon.minOrderValue);
  const savings = isCouponValid
    ? (coupon.type === 'percent'
        ? Math.round(subtotal * coupon.value / 100)
        : coupon.value)
    : 0;

  const handleApplyPromo = async () => {
    const code = promoInput.toUpperCase().trim();
    if (!code) return;
    setPromoError('');
    try {
      const stored = localStorage.getItem('userInfo');
      const token = stored && stored !== 'undefined' ? JSON.parse(stored)?.token : null;
      if (!token) {
        setPromoError('Please log in to apply coupon');
        return;
      }
      const config = {
        headers: { Authorization: `Bearer ${token}` }
      };
      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/coupons/validate`,
        { code, subtotal },
        config
      );
      if (data.valid) {
        dispatch(setCoupon({
          code: data.code,
          type: data.type,
          value: data.value,
          discountAmount: data.discountAmount,
          minOrderValue: data.minOrderValue
        }));
        setPromoError('');
      } else {
        setPromoError('Invalid coupon code');
        dispatch(clearCoupon());
      }
    } catch (err) {
      setPromoError(err.response?.data?.message || 'Invalid coupon code');
      dispatch(clearCoupon());
    }
  };

  const shippingThreshold = 2000;
  const isFreeShipping = (subtotal - savings) > shippingThreshold;
  const shippingFee = isFreeShipping ? 0 : 200;
  const grandTotal = subtotal - savings + shippingFee;

  return (
    <AnimatePresence>
      {isCartOpen && (
        <>
          {/* Back overlay */}
          <Backdrop
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsCartOpen(false)}
          />

          {/* Slider panel */}
          <DrawerPanel
            initial={{ x: 420 }}
            animate={{ x: 0 }}
            exit={{ x: 420 }}
            transition={{ type: 'tween', duration: 0.3 }}
          >
            <DrawerHeader>
              <DrawerTitle>
                <ShoppingBag size={20} style={{ color: '#F85606' }} />
                <span>My Cart ({cartItems.reduce((acc, c) => acc + (c.quantity || 1), 0)} items)</span>
              </DrawerTitle>
              <CloseButton onClick={() => setIsCartOpen(false)}>
                <X size={20} />
              </CloseButton>
            </DrawerHeader>

            {/* Scrollable list */}
            {cartItems.length === 0 ? (
              <EmptyContainer>
                <EmptyIconBox>
                  <ShoppingBag size={36} />
                </EmptyIconBox>
                <EmptyTitle>Your cart is empty</EmptyTitle>
                <EmptyText>You haven't added any products to your bag yet. Let's find some deals!</EmptyText>
                <StartShoppingBtn onClick={() => setIsCartOpen(false)}>
                  Start Shopping
                </StartShoppingBtn>
              </EmptyContainer>
            ) : (
              <>
                <CartItemsList>
                  {cartItems.map((item) => (
                    <CartItemCard key={item.cartItemId}>
                      <Link to={`/product/${item._id}`} onClick={() => setIsCartOpen(false)}>
                        <ItemThumbnail src={item.image || item.images?.[0]} alt={item.name} />
                      </Link>
                      <ItemInfo>
                        <ItemName to={`/product/${item._id}`} onClick={() => setIsCartOpen(false)}>
                          {item.name}
                        </ItemName>
                        
                        {(item.selectedColor || item.selectedSize) && (
                          <ItemVariantText>
                            {[item.selectedColor, item.selectedSize].filter(Boolean).join(' / ')}
                          </ItemVariantText>
                        )}
                        
                        <QtyPriceRow>
                          <Stepper>
                            <StepperBtn
                              disabled={(item.quantity || 1) <= 1}
                              onClick={() => handleQtyChange(item.cartItemId, (item.quantity || 1) - 1)}
                            >
                              <Minus size={12} />
                            </StepperBtn>
                            <StepperValue>{item.quantity || 1}</StepperValue>
                            <StepperBtn
                              onClick={() => handleQtyChange(item.cartItemId, (item.quantity || 1) + 1)}
                            >
                              <Plus size={12} />
                            </StepperBtn>
                          </Stepper>
                          
                          <PriceText>
                            Rs. {(item.price * (item.quantity || 1)).toLocaleString()}
                          </PriceText>
                        </QtyPriceRow>
                      </ItemInfo>
                      
                      <TrashButton onClick={() => dispatch(removeFromCart(item.cartItemId))}>
                        <Trash2 size={15} />
                      </TrashButton>
                    </CartItemCard>
                  ))}
                </CartItemsList>

                {/* Footer price cost list summary */}
                <DrawerFooter>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    <label style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', color: '#8A8A8A', display: 'block', marginBottom: '4px' }}>
                      Apply Promo Code
                    </label>
                    {coupon ? (
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(0, 176, 116, 0.08)', border: '1px solid rgba(0, 176, 116, 0.2)', borderRadius: '6px', padding: '8px 12px' }}>
                        <span style={{ fontSize: '13px', color: '#00B074', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <Check size={14} /> {coupon.code} ({coupon.type === 'percent' ? `${coupon.value}%` : `PKR ${coupon.value}`} Off)
                        </span>
                        <button
                          onClick={() => {
                            dispatch(clearCoupon());
                            setPromoInput('');
                          }}
                          style={{ background: 'none', border: 'none', color: '#FF3B3B', fontSize: '11px', fontWeight: '750', textTransform: 'uppercase', cursor: 'pointer' }}
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <PromoBox>
                        <PromoInput
                          placeholder="e.g. SAVE10"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value)}
                        />
                        <PromoBtn onClick={handleApplyPromo}>Apply</PromoBtn>
                      </PromoBox>
                    )}
                    {promoError && (
                      <span style={{ fontSize: '11px', color: '#FF3B3B', fontWeight: '700', marginTop: '4px' }}>
                        {promoError}
                      </span>
                    )}
                    {coupon && !isCouponValid && (
                      <span style={{ fontSize: '11px', color: '#FF3B3B', fontWeight: '700', marginTop: '4px' }}>
                        Subtotal below PKR {coupon.minOrderValue} min limit
                      </span>
                    )}
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                    <CostRow>
                      <span>Subtotal:</span>
                      <span style={{ color: '#1A1A2E', fontWeight: '700' }}>Rs. {subtotal.toLocaleString()}</span>
                    </CostRow>
                    {savings > 0 && (
                      <CostRow className="savings">
                        <span>Promo Discount:</span>
                        <span>- Rs. {savings.toLocaleString()}</span>
                      </CostRow>
                    )}
                    <CostRow className="shipping">
                      <span>Shipping Fee:</span>
                      {isFreeShipping ? (
                        <span className="free">FREE</span>
                      ) : (
                        <span style={{ color: '#1A1A2E', fontWeight: '700' }}>Rs. {shippingFee.toLocaleString()}</span>
                      )}
                    </CostRow>
                    
                    <CostRow className="total">
                      <span>Grand Total:</span>
                      <span style={{ color: '#F85606' }}>Rs. {grandTotal.toLocaleString()}</span>
                    </CostRow>
                  </div>

                  <CheckoutBtn onClick={handleProceedToCheckout}>
                    Proceed to Checkout
                  </CheckoutBtn>
                  
                  <ContinueText onClick={() => setIsCartOpen(false)}>
                    Continue Shopping
                  </ContinueText>
                </DrawerFooter>
              </>
            )}
          </DrawerPanel>
        </>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
