import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { Check, Loader2, CreditCard, Truck, ShieldCheck, MapPin, ArrowRight } from 'lucide-react';
import { clearCart, setCoupon, clearCoupon } from '../redux/cartSlice';
import SEO from '../components/SEO';
import {
  CheckoutContainer, ContentWrapper, ProgressWrapper, ProgressLine, ProgressLineActive,
  StepNode, StepCircle, StepLabel, CheckoutGrid, FormSection, SectionTitle,
  FormGroup, FieldLabel, StyledInput, StyledSelect, ErrorMsg, RowFields,
  PaymentOptionCard, PaymentLabel, Badge, NoticeBox, ButtonsRow, BackBtn, ContinueBtn,
  SummaryCard, SummaryItemsList, SummaryItem, SummaryItemName, SummaryCostRow,
  SuccessCard, SuccessCheckmark, SuccessTitle, SuccessText, OrderRefBox,
  SuccessButtons, TrackBtn, HomeBtn, SummaryPromoRow, PromoBtn
} from '../styles/Checkout.styles';

// ==========================================
// REACT CHECKOUT COMPONENT
// ==========================================

const Checkout = () => {
  const [step, setStep] = useState(1); // 1, 2, 3
  const cartItems = useSelector(s => s.cart.cartItems);
  const coupon = useSelector(s => s.cart.coupon);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  // Redirect if cart is empty and not on success step
  useEffect(() => {
    if (cartItems.length === 0 && step < 3) {
      navigate('/');
    }
  }, [cartItems, step, navigate]);

  // Step 1 Shipping Forms Form State
  const [fullName, setFullName] = useState(userInfo?.name || '');
  const [email, setEmail] = useState(userInfo?.email || '');
  const [phone, setPhone] = useState(userInfo?.phone || '');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [city, setCity] = useState('');
  const [province, setProvince] = useState('Punjab');
  const [postalCode, setPostalCode] = useState('');

  // Validations Errors
  const [errors, setErrors] = useState({});

  // Promo code validation in checkout
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  // Payment Selection
  const [paymentMethod, setPaymentMethod] = useState('COD'); // COD only allowed

  // Placed Order Details
  const [createdOrder, setCreatedOrder] = useState(null);
  const [placingOrder, setPlacingOrder] = useState(false);

  // Calculations
  const subtotal = cartItems.reduce((acc, curr) => acc + curr.price * (curr.quantity || 1), 0);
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
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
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

  const handleStep1Submit = (e) => {
    e.preventDefault();
    const tempErrors = {};
    if (!fullName.trim()) tempErrors.fullName = 'Full Name is required';
    if (!email.trim() || !/\S+@\S+\.\S+/.test(email)) tempErrors.email = 'Valid Email is required';
    if (!phone.trim()) tempErrors.phone = 'Phone Number is required';
    if (!addressLine1.trim()) tempErrors.addressLine1 = 'Address Line 1 is required';
    if (!city.trim()) tempErrors.city = 'City is required';
    if (!postalCode.trim()) tempErrors.postalCode = 'Postal Code is required';

    setErrors(tempErrors);
    if (Object.keys(tempErrors).length === 0) {
      setStep(2);
    }
  };

  const shippingFee = (subtotal - savings) > 2000 ? 0 : 200;
  const grandTotal = subtotal - savings + shippingFee;

  const handlePlaceOrder = async () => {
    setPlacingOrder(true);
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`
        }
      };

      // 1. Sync cart to DB Cart
      for (const item of cartItems) {
        await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/cart`, {
          productId: item._id,
          qty: item.quantity || 1,
          color: item.selectedColor || '',
          size: item.selectedSize || '',
        }, config);
      }

      // 2. Submit order details (passing items snap and coupon fields!)
      const fullAddress = `${addressLine1} ${addressLine2 ? addressLine2 : ''}, Province: ${province}`.trim();
      const { data } = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/orders`, {
        items: cartItems.map(item => ({
          product: item._id,
          name: item.name,
          qty: item.quantity || 1,
          image: item.image || item.images?.[0],
          selectedColor: item.selectedColor || '',
          selectedSize: item.selectedSize || '',
          price: item.price
        })),
        shippingAddress: {
          address: fullAddress,
          city: city,
          postalCode: postalCode,
          country: 'Pakistan'
        },
        paymentMethod: paymentMethod,
        shippingCost: shippingFee,
        discountAmount: savings,
        couponDiscount: savings,
        couponCode: coupon ? coupon.code : undefined,
        subtotal: subtotal,
        total: grandTotal
      }, config);

      if (data) {
        setCreatedOrder(data);
        dispatch(clearCart());
        setStep(3); // confirmation success step
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Order checkout failed. Please check stock levels.');
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <CheckoutContainer>
      <SEO title="Secure Checkout" description="Complete your VocoMart checkout purchase process." />
      <ContentWrapper>
        {/* Progress indicator */}
        <ProgressWrapper>
          <ProgressLine />
          <ProgressLineActive width={step === 1 ? 0 : step === 2 ? 50 : 100} />
          
          <StepNode>
            <StepCircle active={step === 1} completed={step > 1}>
              {step > 1 ? <Check size={18} /> : '1'}
            </StepCircle>
            <StepLabel active={step === 1} completed={step > 1}>Shipping</StepLabel>
          </StepNode>

          <StepNode>
            <StepCircle active={step === 2} completed={step > 2}>
              {step > 2 ? <Check size={18} /> : '2'}
            </StepCircle>
            <StepLabel active={step === 2} completed={step > 2}>Payment</StepLabel>
          </StepNode>

          <StepNode>
            <StepCircle active={step === 3}>3</StepCircle>
            <StepLabel active={step === 3}>Confirmation</StepLabel>
          </StepNode>
        </ProgressWrapper>

        {step < 3 ? (
          <CheckoutGrid>
            {/* LEFT WIZARD PANEL */}
            <div>
              {step === 1 && (
                <FormSection>
                  <SectionTitle>
                    <MapPin size={18} style={{ color: '#F85606' }} />
                    <span>Shipping Address Details</span>
                  </SectionTitle>

                  <form onSubmit={handleStep1Submit}>
                    <FormGroup>
                      <FieldLabel>Full Name *</FieldLabel>
                      <StyledInput
                        type="text"
                        placeholder="Enter full name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        error={!!errors.fullName}
                        data-voice-field="name"
                      />
                      {errors.fullName && <ErrorMsg>{errors.fullName}</ErrorMsg>}
                    </FormGroup>

                    <RowFields>
                      <FormGroup>
                        <FieldLabel>Email Address *</FieldLabel>
                        <StyledInput
                          type="email"
                          placeholder="e.g. customer@gmail.com"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          error={!!errors.email}
                          data-voice-field="email"
                        />
                        {errors.email && <ErrorMsg>{errors.email}</ErrorMsg>}
                      </FormGroup>

                      <FormGroup>
                        <FieldLabel>Phone Number *</FieldLabel>
                        <StyledInput
                          type="tel"
                          placeholder="e.g. 03001234567"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          error={!!errors.phone}
                          data-voice-field="phone"
                        />
                        {errors.phone && <ErrorMsg>{errors.phone}</ErrorMsg>}
                      </FormGroup>
                    </RowFields>

                    <FormGroup>
                      <FieldLabel>Address Line 1 *</FieldLabel>
                      <StyledInput
                        type="text"
                        placeholder="House, Street details"
                        value={addressLine1}
                        onChange={(e) => setAddressLine1(e.target.value)}
                        error={!!errors.addressLine1}
                        data-voice-field="address"
                      />
                      {errors.addressLine1 && <ErrorMsg>{errors.addressLine1}</ErrorMsg>}
                    </FormGroup>

                    <FormGroup>
                      <FieldLabel>Address Line 2 (Optional)</FieldLabel>
                      <StyledInput
                        type="text"
                        placeholder="Apartment, building, suite info"
                        value={addressLine2}
                        onChange={(e) => setAddressLine2(e.target.value)}
                        data-voice-field="apartment"
                      />
                    </FormGroup>

                    <RowFields>
                      <FormGroup>
                        <FieldLabel>City *</FieldLabel>
                        <StyledInput
                          type="text"
                          placeholder="City name"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          error={!!errors.city}
                          data-voice-field="city"
                        />
                        {errors.city && <ErrorMsg>{errors.city}</ErrorMsg>}
                      </FormGroup>

                      <FormGroup>
                        <FieldLabel>Province / Region *</FieldLabel>
                        <StyledSelect
                          value={province}
                          onChange={(e) => setProvince(e.target.value)}
                        >
                          <option value="Punjab">Punjab</option>
                          <option value="Sindh">Sindh</option>
                          <option value="KPK">KPK (Khyber Pakhtunkhwa)</option>
                          <option value="Balochistan">Balochistan</option>
                        </StyledSelect>
                      </FormGroup>
                    </RowFields>

                    <FormGroup style={{ width: '49%' }}>
                      <FieldLabel>Postal Code *</FieldLabel>
                      <StyledInput
                        type="text"
                        placeholder="Postal / Zip code"
                        value={postalCode}
                        onChange={(e) => setPostalCode(e.target.value)}
                        error={!!errors.postalCode}
                        data-voice-field="postal"
                      />
                      {errors.postalCode && <ErrorMsg>{errors.postalCode}</ErrorMsg>}
                    </FormGroup>

                    <ButtonsRow>
                      <ContinueBtn type="submit">
                        <span>Continue to Payment</span>
                        <ArrowRight size={16} />
                      </ContinueBtn>
                    </ButtonsRow>
                  </form>
                </FormSection>
              )}

              {step === 2 && (
                <FormSection>
                  <SectionTitle>
                    <CreditCard size={18} style={{ color: '#F85606' }} />
                    <span>Select Payment Option</span>
                  </SectionTitle>

                  {/* Cash on Delivery */}
                  <PaymentOptionCard selected={paymentMethod === 'COD'} onClick={() => setPaymentMethod('COD')}>
                    <PaymentLabel>
                      <input
                        type="radio"
                        checked={paymentMethod === 'COD'}
                        readOnly
                        style={{ accentColor: '#F85606', width: '16px', height: '16px' }}
                      />
                      <span>Cash on Delivery (COD)</span>
                    </PaymentLabel>
                    <Truck size={18} style={{ color: '#F85606' }} />
                  </PaymentOptionCard>

                  {/* JazzCash */}
                  <PaymentOptionCard disabled className="disabled">
                    <PaymentLabel>
                      <input
                        type="radio"
                        disabled
                        style={{ width: '16px', height: '16px' }}
                      />
                      <span>JazzCash Wallet</span>
                    </PaymentLabel>
                    <Badge>Coming Soon</Badge>
                  </PaymentOptionCard>

                  {/* Easypaisa */}
                  <PaymentOptionCard disabled className="disabled">
                    <PaymentLabel>
                      <input
                        type="radio"
                        disabled
                        style={{ width: '16px', height: '16px' }}
                      />
                      <span>Easypaisa Wallet</span>
                    </PaymentLabel>
                    <Badge>Coming Soon</Badge>
                  </PaymentOptionCard>

                  {paymentMethod === 'COD' && (
                    <NoticeBox>
                      <strong>Cash on Delivery:</strong> Pay the logistics courier officer in cash when the package arrives at your shipping destination address. Please ensure you keep the exact total amount ready.
                    </NoticeBox>
                  )}

                  <ButtonsRow>
                    <BackBtn type="button" onClick={() => setStep(1)}>
                      Back to Shipping
                    </BackBtn>
                    <ContinueBtn type="button" disabled={placingOrder} onClick={handlePlaceOrder}>
                      {placingOrder ? (
                        <>
                          <Loader2 size={16} className="animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck size={16} />
                          <span>Place Order (COD)</span>
                        </>
                      )}
                    </ContinueBtn>
                  </ButtonsRow>
                </FormSection>
              )}
            </div>

            {/* RIGHT SIDEBAR ORDER SUMMARY */}
            <SummaryCard>
              <h3 style={{ fontSize: '15px', fontWeight: '800', margin: '0 0 16px', borderBottom: '1px solid rgba(26,26,46,0.08)', paddingBottom: '8px' }}>
                Order Summary
              </h3>

              <SummaryItemsList>
                {cartItems.map((item) => (
                  <SummaryItem key={item.cartItemId}>
                    <img src={item.image || item.images?.[0]} alt={item.name} style={{ width: '40px', height: '40px', objectFit: 'contain', border: '1px solid #eee', borderRadius: '4px' }} />
                    <SummaryItemName>{item.name}</SummaryItemName>
                    <span style={{ fontSize: '12px', color: '#8A8A8A', fontWeight: '650' }}>x{item.quantity || 1}</span>
                    <span style={{ fontWeight: '750' }}>Rs. {(item.price * (item.quantity || 1)).toLocaleString()}</span>
                  </SummaryItem>
                ))}
              </SummaryItemsList>

              {/* Promo input in checkout summary sidebar */}
              {step === 1 && (
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '10px', fontWeight: '800', textTransform: 'uppercase', color: '#8A8A8A', display: 'block', marginBottom: '6px' }}>
                    Apply Coupon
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
                    <SummaryPromoRow>
                      <StyledInput
                        placeholder="Promo Code"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        style={{ padding: '8px 12px', fontSize: '12px' }}
                      />
                      <PromoBtn onClick={handleApplyPromo} style={{ padding: '8px 12px', fontSize: '12px' }}>Apply</PromoBtn>
                    </SummaryPromoRow>
                  )}
                  {promoError && <ErrorMsg>{promoError}</ErrorMsg>}
                  {coupon && !isCouponValid && (
                    <span style={{ fontSize: '11px', color: '#FF3B3B', fontWeight: '700', marginTop: '4px', display: 'block' }}>
                      Subtotal below PKR {coupon.minOrderValue} min limit
                    </span>
                  )}
                </div>
              )}

              {/* Price list */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                <SummaryCostRow>
                  <span>Subtotal:</span>
                  <span style={{ color: '#1A1A2E' }}>Rs. {subtotal.toLocaleString()}</span>
                </SummaryCostRow>
                {savings > 0 && (
                  <SummaryCostRow className="savings" style={{ color: '#00B074' }}>
                    <span>Promo Discount:</span>
                    <span>- Rs. {savings.toLocaleString()}</span>
                  </SummaryCostRow>
                )}
                <SummaryCostRow className="shipping">
                  <span>Shipping Fee:</span>
                  {shippingFee === 0 ? (
                    <span className="free">FREE</span>
                  ) : (
                    <span style={{ color: '#1A1A2E' }}>Rs. {shippingFee.toLocaleString()}</span>
                  )}
                </SummaryCostRow>

                <SummaryCostRow className="total">
                  <span>Grand Total:</span>
                  <span style={{ color: '#F85606', fontSize: '18px' }}>Rs. {grandTotal.toLocaleString()}</span>
                </SummaryCostRow>
              </div>
            </SummaryCard>
          </CheckoutGrid>
        ) : (
          /* STEP 3: SUCCESS CONFIRMATION OVERLAY */
          <SuccessCard>
            <SuccessCheckmark
              as={motion.div}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            >
              <Check size={36} />
            </SuccessCheckmark>
            <SuccessTitle>Order Placed Successfully!</SuccessTitle>
            <SuccessText>
              Thank you, {fullName}. Your e-commerce order request has been submitted to logistics dispatch.
            </SuccessText>
            
            {createdOrder && (
              <OrderRefBox>
                ORDER REFERENCE ID:<br />
                <span style={{ fontSize: '14px', color: '#F85606' }}>#{createdOrder._id}</span>
              </OrderRefBox>
            )}

            <SuccessButtons>
              <TrackBtn to="/profile?tab=orders">
                Track Order
              </TrackBtn>
              <HomeBtn to="/">
                Continue Shopping
              </HomeBtn>
            </SuccessButtons>
          </SuccessCard>
        )}
      </ContentWrapper>
    </CheckoutContainer>
  );
};

export default Checkout;
