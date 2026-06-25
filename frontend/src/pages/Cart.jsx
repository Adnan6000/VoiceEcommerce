import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag, Check } from 'lucide-react';
import { removeFromCart, updateQuantity, setCoupon, clearCoupon } from '../redux/cartSlice';
import SEO from '../components/SEO';
import axios from 'axios';
import {
  CartPageContainer, ContentWrapper, PageTitle, CartGrid, ItemsSection,
  CartItemRow, ItemThumbnail, ItemDetails, ItemName, ItemVariants,
  Stepper, StepperBtn, StepperValue, PriceGroup, UnitPriceText, LinePriceText,
  ActionButtons, RemoveButton, SummaryCard, CardHeading, CostRow,
  CouponBox, CouponInput, CouponBtn, CheckoutLink,
  EmptyCartCard, EmptyIconBox, StartShoppingLink
} from '../styles/Cart.styles';

// ==========================================
// REACT CART COMPONENT
// ==========================================

const Cart = () => {
  const cartItems = useSelector(s => s.cart.cartItems);
  const coupon = useSelector(s => s.cart.coupon);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Coupon state
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  const handleQtyChange = (cartItemId, val) => {
    dispatch(updateQuantity({ cartItemId, quantity: Math.max(1, val) }));
  };

  // Calculations
  const subtotal = cartItems.reduce((t, item) => t + item.price * (item.quantity || 1), 0);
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
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        }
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
    <CartPageContainer>
      <SEO title="Shopping Cart" description="Review items inside your shopping bag before continuing checkout." />
      
      <ContentWrapper>
        <PageTitle>
          Shopping <span>Cart</span>
        </PageTitle>

        {cartItems.length === 0 ? (
          <EmptyCartCard>
            <EmptyIconBox>
              <ShoppingBag size={40} />
            </EmptyIconBox>
            <h2 style={{ fontSize: '20px', fontWeight: '800', margin: 0 }}>Your cart is empty</h2>
            <p style={{ color: '#8A8A8A', fontSize: '14px', margin: '0 0 10px', maxWidth: '400px', lineHeight: '1.4' }}>
              Looks like you haven't added anything to your cart. Explore our homepage deals to find active promotions.
            </p>
            <StartShoppingLink to="/">
              Start Shopping
            </StartShoppingLink>
          </EmptyCartCard>
        ) : (
          <CartGrid>
            {/* LEFT CART ITEMS LIST */}
            <ItemsSection>
              {cartItems.map((item) => {
                const productId = item._id || item.product || item.cartItemId?.split('-')?.[0];
                return (
                <CartItemRow key={item.cartItemId}>
                  <Link to={`/product/${productId}`} style={{ flexShrink: 0, cursor: 'pointer' }}>
                    <ItemThumbnail src={item.image || item.images?.[0]} alt={item.name} />
                  </Link>

                  <ItemDetails>
                    <ItemName to={`/product/${productId}`}>
                      {item.name}
                    </ItemName>
                    
                    {(item.selectedColor || item.selectedSize) && (
                      <ItemVariants>
                        {[item.selectedColor, item.selectedSize].filter(Boolean).join(' / ')}
                      </ItemVariants>
                    )}
                  </ItemDetails>

                  <ActionButtons>
                    <Stepper>
                      <StepperBtn
                        disabled={(item.quantity || 1) <= 1}
                        onClick={() => handleQtyChange(item.cartItemId, (item.quantity || 1) - 1)}
                      >
                        <Minus size={13} />
                      </StepperBtn>
                      <StepperValue>{item.quantity || 1}</StepperValue>
                      <StepperBtn
                        onClick={() => handleQtyChange(item.cartItemId, (item.quantity || 1) + 1)}
                      >
                        <Plus size={13} />
                      </StepperBtn>
                    </Stepper>
                    
                    <PriceGroup>
                      <LinePriceText>
                        Rs. {(item.price * (item.quantity || 1)).toLocaleString()}
                      </LinePriceText>
                      {item.quantity > 1 && (
                        <UnitPriceText>
                          Rs. {item.price.toLocaleString()} each
                        </UnitPriceText>
                      )}
                    </PriceGroup>

                    <RemoveButton onClick={() => dispatch(removeFromCart(item.cartItemId))}>
                      <Trash2 size={16} />
                    </RemoveButton>
                  </ActionButtons>
                </CartItemRow>
              );
              })}
            </ItemsSection>

            {/* RIGHT SIDEBAR CALCULATIONS */}
            <SummaryCard>
              <CardHeading>Order Summary</CardHeading>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <CostRow>
                  <span>Subtotal:</span>
                  <span style={{ color: '#1A1A2E', fontWeight: '700' }}>Rs. {subtotal.toLocaleString()}</span>
                </CostRow>
                
                {savings > 0 && (
                  <CostRow className="savings">
                    <span>Coupon Savings:</span>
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

              {/* Promo validation */}
              <div style={{ marginTop: '8px', borderTop: '1px solid rgba(26,26,46,0.06)', paddingTop: '16px' }}>
                <label style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', color: '#8A8A8A', display: 'block', marginBottom: '6px' }}>
                  Have a Promo Code?
                </label>
                {coupon ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: 'rgba(0, 176, 116, 0.08)', border: '1px solid rgba(0, 176, 116, 0.2)', borderRadius: '6px', padding: '8px 12px' }}>
                    <span style={{ fontSize: '12px', color: '#00B074', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Check size={12} /> {coupon.code} ({coupon.type === 'percent' ? `${coupon.value}%` : `PKR ${coupon.value}`} Off)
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
                  <CouponBox>
                    <CouponInput
                      placeholder="Coupon Code"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                    />
                    <CouponBtn onClick={handleApplyPromo}>Apply</CouponBtn>
                  </CouponBox>
                )}
                {promoError && (
                  <span style={{ fontSize: '11px', color: '#FF3B3B', fontWeight: '700', marginTop: '6px', display: 'block' }}>
                    {promoError}
                  </span>
                )}
                {coupon && !isCouponValid && (
                  <span style={{ fontSize: '11px', color: '#FF3B3B', fontWeight: '700', marginTop: '6px', display: 'block' }}>
                    Subtotal below PKR {coupon.minOrderValue} min limit
                  </span>
                )}
              </div>

              <CheckoutLink to="/checkout">
                <span>Proceed to Checkout</span>
              </CheckoutLink>
            </SummaryCard>
          </CartGrid>
        )}
      </ContentWrapper>
    </CartPageContainer>
  );
};

export default Cart;