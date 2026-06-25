import React, { useState, useEffect, useMemo } from 'react';
import styled from 'styled-components';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useDispatch } from 'react-redux';
import { addToCart } from '../redux/cartSlice';
import {
  User, Package, LogOut, CheckCircle, Clock, Shield,
  MapPin, Phone, Mail, Calendar, ChevronRight, ChevronDown, ShoppingBag, Settings, Heart, Trash2
} from 'lucide-react';
import SEO from '../components/SEO';

// ==========================================
// STYLED COMPONENTS FOR PROFILE PAGE
// ==========================================

const ProfilePageContainer = styled.div`
  background-color: #F8F9FA;
  min-height: 100vh;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  color: #1A1A2E;
  padding: 40px 0 80px;
  text-align: left;
`;

const ContentWrapper = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
  
  @media (max-width: 768px) {
    padding: 0 16px;
  }
`;

const ProfileLayout = styled.div`
  display: grid;
  grid-template-columns: 280px 1fr;
  gap: 32px;
  align-items: start;
  
  @media (max-width: 992px) {
    grid-template-columns: 1fr;
  }
`;

// Left Sidebar Card
const SidebarCard = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 15px rgba(26,26,46,0.03);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  box-sizing: border-box;
  position: sticky;
  top: 130px;
`;

const AvatarContainer = styled.div`
  width: 80px;
  height: 80px;
  border-radius: 16px;
  background-color: #1A1A2E;
  color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 32px;
  font-weight: 800;
  margin-bottom: 16px;
  border: 2px solid #FFFFFF;
  box-shadow: 0 4px 12px rgba(26,26,46,0.15);
`;

const UserName = styled.h2`
  font-size: 18px;
  font-weight: 800;
  margin: 0 0 4px;
`;

const UserEmailText = styled.p`
  font-size: 12px;
  color: #8A8A8A;
  margin: 0 0 16px;
`;

const AdminBadge = styled.span`
  background-color: #FFF9E6;
  color: #FFD700;
  border: 1px solid rgba(255, 215, 0, 0.3);
  font-size: 10px;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 12px;
  text-transform: uppercase;
  margin-bottom: 20px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

const VerticalTabList = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  border-top: 1px solid rgba(26,26,46,0.06);
  padding-top: 20px;
  margin-top: 8px;
`;

const TabLinkButton = styled.button`
  background-color: ${props => props.active ? 'rgba(248, 86, 6, 0.08)' : 'transparent'};
  color: ${props => props.active ? '#F85606' : '#1A1A2E'};
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 700;
  text-align: left;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: rgba(248, 86, 6, 0.04);
    color: #F85606;
  }
`;

const LogoutButton = styled.button`
  background-color: rgba(255, 59, 59, 0.05);
  color: #FF3B3B;
  border: 1px solid rgba(255, 59, 59, 0.1);
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  margin-top: 16px;
  
  &:hover {
    background-color: rgba(255, 59, 59, 0.1);
  }
`;

// Right Content Card
const ContentPanel = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 12px;
  padding: 30px;
  box-shadow: 0 4px 15px rgba(26,26,46,0.03);
  box-sizing: border-box;
`;

const PanelTitle = styled.h2`
  font-size: 20px;
  font-weight: 850;
  margin: 0 0 24px;
  border-bottom: 1.5px solid rgba(26,26,46,0.06);
  padding-bottom: 12px;
  display: flex;
  align-items: center;
  gap: 10px;
`;

// Form input fields
const FormGroup = styled.div`
  margin-bottom: 16px;
`;

const FieldLabel = styled.label`
  display: block;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  color: #8A8A8A;
  margin-bottom: 6px;
`;

const StyledInput = styled.input`
  width: 100%;
  padding: 12px 16px;
  border-radius: 6px;
  border: 1.5px solid rgba(26,26,46,0.15);
  font-size: 14px;
  outline: none;
  font-family: inherit;
  box-sizing: border-box;
  
  &:focus {
    border-color: #F85606;
  }
`;

const StyledTextarea = styled.textarea`
  width: 100%;
  padding: 12px 16px;
  border-radius: 6px;
  border: 1.5px solid rgba(26,26,46,0.15);
  font-size: 14px;
  outline: none;
  font-family: inherit;
  box-sizing: border-box;
  resize: vertical;
  
  &:focus {
    border-color: #F85606;
  }
`;

const SubmitBtn = styled.button`
  background-color: #F85606;
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 12px 24px;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background-color 0.2s ease;
  
  &:hover:not(:disabled) {
    background-color: #d94200;
  }
  
  &:disabled {
    opacity: 0.6;
  }
`;

const AlertSuccess = styled.div`
  background-color: #E8F8F2;
  border: 1px solid rgba(0, 176, 116, 0.2);
  color: #00B074;
  font-size: 13px;
  font-weight: 600;
  padding: 12px;
  border-radius: 6px;
  margin-bottom: 16px;
  display: flex;
  align-items: center;
  gap: 8px;
`;

// Order History Cards
const OrderCard = styled.div`
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.02);
`;

const OrderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  border-bottom: 1px solid rgba(26,26,46,0.06);
  padding-bottom: 12px;
  margin-bottom: 12px;
`;

const OrderIdText = styled.span`
  font-family: monospace;
  font-size: 12px;
  font-weight: 700;
  color: #8A8A8A;
`;

// Custom Order Badges
const StatusBadge = styled.span`
  color: #FFFFFF;
  background-color: ${props => 
    props.status === 'Delivered' ? '#00B074' : 
    props.status === 'Shipped' ? '#0084FF' : '#F85606'
  };
  font-size: 11px;
  font-weight: 700;
  padding: 6px 12px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  gap: 4px;
`;

const OrderItemsList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

const OrderItemRow = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
  background-color: #F8F9FA;
  padding: 10px;
  border-radius: 6px;
`;

const OrderItemName = styled.span`
  font-size: 13px;
  font-weight: 600;
  flex-grow: 1;
`;

const OrderItemQty = styled.span`
  font-size: 12px;
  color: #8A8A8A;
`;

const OrderItemCost = styled.span`
  font-size: 13px;
  font-weight: 750;
`;

const OrderFooter = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 16px;
  padding-top: 12px;
  border-top: 1px solid rgba(26,26,46,0.06);
`;

const OrderTotalText = styled.span`
  font-size: 16px;
  font-weight: 850;
  color: #F85606;
`;

// Wishlist Grid Styles
const WishlistGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
  
  @media (max-width: 992px) {
    grid-template-columns: repeat(2, 1fr);
  }
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const WishlistCard = styled.div`
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.08);
  border-radius: 8px;
  padding: 12px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

const WishlistThumb = styled.img`
  width: 100%;
  height: 120px;
  object-fit: contain;
  background-color: #F8F9FA;
  border-radius: 6px;
  padding: 8px;
  box-sizing: border-box;
`;

const WishlistPrice = styled.span`
  color: #F85606;
  font-size: 14px;
  font-weight: 850;
`;

const WishlistDeleteBtn = styled.button`
  position: absolute;
  top: 8px;
  right: 8px;
  background-color: #FFFFFF;
  border: 1px solid rgba(26,26,46,0.1);
  color: #8A8A8A;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  z-index: 5;
  
  &:hover {
    color: #FF3B3B;
    background-color: #FFF0F0;
  }
`;

// Timeline Styled Components
const TimelineContainer = styled.div`
  margin-top: 20px;
  border-left: 2px solid #E5E7EB;
  padding-left: 20px;
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 20px;
`;

const TimelineStep = styled.div`
  position: relative;
  display: flex;
  gap: 16px;
  text-align: left;
`;

const TimelineDot = styled.div`
  position: absolute;
  left: -27px;
  top: 4px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background-color: ${props => props.$active ? '#F85606' : '#9CA3AF'};
  border: 2px solid #FFFFFF;
  box-shadow: 0 0 0 2px ${props => props.$active ? 'rgba(248, 86, 6, 0.2)' : 'transparent'};
  transition: all 0.3s ease;
`;

const TimelineContent = styled.div`
  display: flex;
  flex-direction: column;
  gap: 4px;
`;

const TimelineStatus = styled.span`
  font-size: 13px;
  font-weight: 700;
  color: #1A1A2E;
`;

const TimelineNote = styled.span`
  font-size: 12px;
  color: #6B7280;
`;

const TimelineTime = styled.span`
  font-size: 11px;
  color: #9CA3AF;
`;

const ExpandedDetails = styled(motion.div)`
  margin-top: 16px;
  padding-top: 16px;
  border-top: 1px dashed rgba(26, 26, 46, 0.08);
  overflow: hidden;
`;

const DetailsGrid = styled.div`
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin-bottom: 20px;
  
  @media (max-width: 480px) {
    grid-template-columns: 1fr;
  }
`;

const DetailsBlock = styled.div`
  background-color: #F9FAFB;
  border: 1px solid #E5E7EB;
  border-radius: 8px;
  padding: 12px;
`;

const DetailsBlockTitle = styled.h4`
  font-size: 12px;
  font-weight: 700;
  color: #374151;
  margin: 0 0 8px;
  text-transform: uppercase;
`;

const DetailsBlockText = styled.p`
  font-size: 13px;
  color: #4B5563;
  margin: 0;
  line-height: 1.4;
`;

// ==========================================
// REACT PROFILE COMPONENT
// ==========================================

const Profile = () => {
  const [orders, setOrders] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Extract initial tab from URL params (?tab=settings etc)
  const tabParam = new URLSearchParams(location.search).get('tab');
  const [activeTab, setActiveTab] = useState(tabParam || 'orders'); // orders, wishlist, addresses, settings

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  let userInfo = {};
  try {
    const stored = localStorage.getItem('userInfo');
    if (stored && stored !== 'undefined') {
      userInfo = JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error parsing userInfo:", error);
  }

  // Profile fields state
  const [name, setName] = useState(userInfo.name || '');
  const [email, setEmail] = useState(userInfo.email || '');
  const [phone, setPhone] = useState(userInfo.phone || '');
  const [shippingAddress, setShippingAddress] = useState(userInfo.shippingAddress || '');
  const [password, setPassword] = useState('');
  
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  // Wishlist state loading
  const [wishlist, setWishlist] = useState(() => {
    try {
      const stored = localStorage.getItem('vocomart_wishlist');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const handleRemoveWishlist = (productId) => {
    setWishlist((prev) => {
      const updated = prev.filter((id) => id !== productId);
      localStorage.setItem('vocomart_wishlist', JSON.stringify(updated));
      return updated;
    });
  };

  useEffect(() => {
    if (!userInfo || !userInfo.token) {
      navigate('/login');
      return;
    }

    // Set initial values from userInfo if they changed
    setName(userInfo.name || '');
    setEmail(userInfo.email || '');
    setPhone(userInfo.phone || '');
    setShippingAddress(userInfo.shippingAddress || '');

    const fetchData = async () => {
      try {
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        // Fetch My Orders
        const { data: orderData } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/orders/myorders`, config);
        setOrders(orderData);
        
        // Fetch All Products (for Wishlist display)
        const { data: prodData } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`);
        setAllProducts(prodData.products || prodData);
      } catch (error) {
        console.error("Error fetching profile page data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [navigate, localStorage.getItem('userInfo')]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    window.location.href = '/login';
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setUpdateLoading(true);
      const config = { headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${userInfo.token}` } };
      const { data } = await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/users/profile`, {
        name, email, phone, shippingAddress, password
      }, config);
      
      localStorage.setItem('userInfo', JSON.stringify({ ...data, token: userInfo.token }));
      setUpdateSuccess(true);
      setPassword('');
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (error) {
      alert(error.response?.data?.message || 'Update profile failed');
    } finally {
      setUpdateLoading(false);
    }
  };

  const wishlistedProducts = useMemo(() => {
    return allProducts.filter(p => wishlist.includes(p._id));
  }, [allProducts, wishlist]);

  const handleAddToCartFromWishlist = (product) => {
    if (product.countInStock <= 0) return;
    dispatch(addToCart({
      ...product,
      selectedColor: product.colors?.[0] || '',
      selectedSize: product.sizes?.[0] || '',
      quantity: 1
    }));
    alert("Added to cart!");
  };

  if (!userInfo || !userInfo.token) return null;

  return (
    <ProfilePageContainer>
      <SEO title="My Account Profile" description="Manage your VocoMart orders, addresses, and account credentials." />
      <ContentWrapper>
        <ProfileLayout>
          {/* LEFT USER SIDEBAR CARD */}
          <SidebarCard>
            <AvatarContainer>
              {userInfo.name?.charAt(0).toUpperCase()}
            </AvatarContainer>
            <UserName>{userInfo.name}</UserName>
            <UserEmailText>{userInfo.email}</UserEmailText>

            {userInfo.isAdmin && (
              <AdminBadge>
                <Shield size={11} />
                <span>Admin Account</span>
              </AdminBadge>
            )}

            {/* Sidebar vertical navigation */}
            <VerticalTabList>
              <TabLinkButton active={activeTab === 'orders'} onClick={() => navigate('/profile?tab=orders')}>
                <Package size={16} />
                <span>Order History</span>
              </TabLinkButton>

              <TabLinkButton active={activeTab === 'wishlist'} onClick={() => navigate('/profile?tab=wishlist')}>
                <Heart size={16} />
                <span>My Wishlist</span>
              </TabLinkButton>

              <TabLinkButton active={activeTab === 'addresses'} onClick={() => navigate('/profile?tab=addresses')}>
                <MapPin size={16} />
                <span>My Addresses</span>
              </TabLinkButton>

              <TabLinkButton active={activeTab === 'settings'} onClick={() => navigate('/profile?tab=settings')}>
                <Settings size={16} />
                <span>Account Settings</span>
              </TabLinkButton>
            </VerticalTabList>

            <LogoutButton onClick={handleLogout}>
              <LogOut size={16} />
              <span>Log Out</span>
            </LogoutButton>
          </SidebarCard>

          {/* RIGHT PANELS CONTENT CARDS */}
          <ContentPanel>
            {activeTab === 'orders' && (
              <div>
                <PanelTitle>
                  <Package size={20} style={{ color: '#F85606' }} />
                  <span>Order History</span>
                </PanelTitle>

                {loading ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {[1, 2].map((i) => (
                      <div key={i} style={{ height: '140px', backgroundColor: '#F8F9FA', borderRadius: '8px' }} className="skeleton" />
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div style={{ padding: '60px 20px', textAlign: 'center' }}>
                    <ShoppingBag size={48} style={{ color: '#8A8A8A', marginBottom: '16px' }} />
                    <h3 style={{ margin: '0 0 8px', fontWeight: '800' }}>No Orders Found</h3>
                    <p style={{ color: '#8A8A8A', fontSize: '13px', margin: '0 0 16px' }}>You haven't placed any orders yet on our platform.</p>
                    <Link to="/" style={{ backgroundColor: '#F85606', color: '#FFFFFF', fontWeight: '750', padding: '10px 24px', borderRadius: '4px', textDecoration: 'none', display: 'inline-block' }}>
                      Start Shopping
                    </Link>
                  </div>
                ) : (
                  <div>
                    {orders.map((order) => {
                      // Determine status
                      let status = 'Processing';
                      if (order.isDelivered) {
                        status = 'Delivered';
                      } else if (order.isShipped) {
                        status = 'Shipped';
                      }
                      
                      const isExpanded = expandedOrderId === order._id;
                      
                      return (
                        <OrderCard key={order._id} style={{ cursor: 'pointer' }} onClick={() => setExpandedOrderId(isExpanded ? null : order._id)}>
                          <OrderHeader>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
                              <OrderIdText>ORDER REFERENCE: #{order._id}</OrderIdText>
                              <span style={{ fontSize: '11px', color: '#8A8A8A', fontWeight: '500' }}>
                                Placed on: {new Date(order.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                              <StatusBadge status={status}>
                                {status === 'Delivered' ? <CheckCircle size={12} /> : <Clock size={12} />}
                                <span>{status}</span>
                              </StatusBadge>
                              <ChevronRight size={16} style={{ transform: isExpanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.2s ease', color: '#8A8A8A' }} />
                            </div>
                          </OrderHeader>

                          <OrderItemsList>
                            {(order.items || order.orderItems)?.map((item, idx) => (
                              <OrderItemRow key={idx}>
                                <img src={item.image} alt={item.name} style={{ width: '44px', height: '44px', objectFit: 'contain', border: '1px solid #eee', borderRadius: '4px', backgroundColor: '#fff', padding: '2px' }} />
                                <OrderItemName>{item.name}</OrderItemName>
                                <OrderItemQty>x{item.qty}</OrderItemQty>
                                <OrderItemCost>Rs. {(item.price || item.priceAtPurchase)?.toLocaleString()}</OrderItemCost>
                              </OrderItemRow>
                            ))}
                          </OrderItemsList>

                          <AnimatePresence>
                            {isExpanded && (
                              <ExpandedDetails
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.3 }}
                                onClick={(e) => e.stopPropagation()} // prevent collapsing when clicking internal details
                              >
                                <DetailsGrid>
                                  <DetailsBlock>
                                    <DetailsBlockTitle>Shipping Information</DetailsBlockTitle>
                                    <DetailsBlockText>
                                      <strong>Courier Service:</strong> {order.courierService || 'TCS'}<br />
                                      {order.trackingId && <><strong>Tracking ID:</strong> {order.trackingId}<br /></>}
                                      <strong>Address:</strong> {order.shippingAddress?.address}, {order.shippingAddress?.city}, {order.shippingAddress?.postalCode}<br />
                                      <strong>Country:</strong> {order.shippingAddress?.country || 'Pakistan'}
                                    </DetailsBlockText>
                                  </DetailsBlock>
                                  <DetailsBlock>
                                    <DetailsBlockTitle>Payment & Billing</DetailsBlockTitle>
                                    <DetailsBlockText>
                                      <strong>Payment Method:</strong> {order.paymentMethod || 'COD'}<br />
                                      <strong>Payment Status:</strong> {order.isPaid ? `Paid at ${new Date(order.paidAt).toLocaleDateString()}` : 'Cash on Delivery (Pending)'}<br />
                                      {order.couponCode && <><strong>Coupon Applied:</strong> {order.couponCode} (-Rs. {order.couponDiscount?.toLocaleString()})<br /></>}
                                      <strong>Subtotal:</strong> Rs. {(order.subtotal || (order.totalPrice - (order.shippingCost || 0) + (order.couponDiscount || 0)))?.toLocaleString()}<br />
                                      <strong>Shipping Cost:</strong> Rs. {order.shippingCost || 0}
                                    </DetailsBlockText>
                                  </DetailsBlock>
                                </DetailsGrid>

                                <DetailsBlockTitle>Delivery Milestone Timeline</DetailsBlockTitle>
                                {order.statusHistory && order.statusHistory.length > 0 ? (
                                  <TimelineContainer>
                                    {order.statusHistory.map((history, hIdx) => (
                                      <TimelineStep key={hIdx}>
                                        <TimelineDot $active={hIdx === order.statusHistory.length - 1} />
                                        <TimelineContent>
                                          <TimelineStatus>{history.status}</TimelineStatus>
                                          {history.note && <TimelineNote>{history.note}</TimelineNote>}
                                          <TimelineTime>{new Date(history.updatedAt).toLocaleString('en-PK')}</TimelineTime>
                                        </TimelineContent>
                                      </TimelineStep>
                                    ))}
                                  </TimelineContainer>
                                ) : (
                                  <div style={{ fontStyle: 'italic', fontSize: '12px', color: '#8A8A8A', padding: '10px 0' }}>
                                    No status timeline history logged.
                                  </div>
                                )}
                              </ExpandedDetails>
                            )}
                          </AnimatePresence>

                          <OrderFooter>
                            <span style={{ fontSize: '13px', fontWeight: '600', color: '#8A8A8A' }}>Total amount paid:</span>
                            <OrderTotalText>Rs. {order.totalPrice?.toLocaleString()}</OrderTotalText>
                          </OrderFooter>
                        </OrderCard>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'wishlist' && (
              <div>
                <PanelTitle>
                  <Heart size={20} style={{ color: '#F85606' }} />
                  <span>My Wishlist</span>
                </PanelTitle>

                {wishlistedProducts.length === 0 ? (
                  <div style={{ padding: '60px 20px', textAlign: 'center' }}>
                    <Heart size={48} style={{ color: '#8A8A8A', marginBottom: '16px' }} />
                    <h3 style={{ margin: '0 0 8px', fontWeight: '800' }}>Your wishlist is empty</h3>
                    <p style={{ color: '#8A8A8A', fontSize: '13px', margin: '0 0 16px' }}>Save your favorite items here to purchase them later.</p>
                    <Link to="/" style={{ backgroundColor: '#F85606', color: '#FFFFFF', fontWeight: '750', padding: '10px 24px', borderRadius: '4px', textDecoration: 'none', display: 'inline-block' }}>
                      Add Products
                    </Link>
                  </div>
                ) : (
                  <WishlistGrid>
                    {wishlistedProducts.map((p) => (
                      <WishlistCard key={p._id}>
                        <WishlistDeleteBtn onClick={() => handleRemoveWishlist(p._id)} title="Remove from wishlist">
                          <Trash2 size={14} />
                        </WishlistDeleteBtn>
                        
                        <Link to={`/product/${p._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                          <WishlistThumb src={p.image || p.images?.[0]} alt={p.name} />
                          <h4 style={{ fontSize: '12px', fontWeight: '700', margin: '8px 0 4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {p.name}
                          </h4>
                        </Link>
                        
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                          <WishlistPrice>Rs. {p.price?.toLocaleString()}</WishlistPrice>
                          <button
                            onClick={() => handleAddToCartFromWishlist(p)}
                            disabled={p.countInStock <= 0}
                            style={{ backgroundColor: '#F85606', border: 'none', color: '#FFFFFF', padding: '6px 12px', borderRadius: '4px', fontSize: '11px', fontWeight: '700', cursor: 'pointer' }}
                          >
                            Add to Bag
                          </button>
                        </div>
                      </WishlistCard>
                    ))}
                  </WishlistGrid>
                )}
              </div>
            )}

            {activeTab === 'addresses' && (
              <div>
                <PanelTitle>
                  <MapPin size={20} style={{ color: '#F85606' }} />
                  <span>My Addresses</span>
                </PanelTitle>

                <div style={{ border: '1px solid rgba(26,26,46,0.08)', borderRadius: '8px', padding: '20px', backgroundColor: '#F8F9FA' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px', fontWeight: '700' }}>
                    <MapPin size={16} style={{ color: '#F85606' }} />
                    <span>Default Shipping Destination</span>
                  </div>
                  
                  {shippingAddress ? (
                    <p style={{ fontSize: '14px', lineHeight: '1.5', margin: 0, fontWeight: '500' }}>
                      {shippingAddress}
                    </p>
                  ) : (
                    <p style={{ fontSize: '13px', color: '#8A8A8A', fontStyle: 'italic', margin: 0 }}>
                      No address registered. Update your addresses in the account settings tab.
                    </p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <PanelTitle>
                  <Settings size={20} style={{ color: '#F85606' }} />
                  <span>Account Settings</span>
                </PanelTitle>

                {updateSuccess && (
                  <AlertSuccess>
                    <CheckCircle size={16} />
                    <span>Profile credentials updated successfully!</span>
                  </AlertSuccess>
                )}

                <form onSubmit={handleUpdateProfile}>
                  <FormGroup>
                    <FieldLabel>Full Name</FieldLabel>
                    <StyledInput
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </FormGroup>

                  <FormGroup>
                    <FieldLabel>Email Address</FieldLabel>
                    <StyledInput
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </FormGroup>

                  <FormGroup>
                    <FieldLabel>Phone Number</FieldLabel>
                    <StyledInput
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 03001234567"
                    />
                  </FormGroup>

                  <FormGroup>
                    <FieldLabel>Default Shipping Address</FieldLabel>
                    <StyledTextarea
                      rows="3"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Enter address details"
                    />
                  </FormGroup>

                  <FormGroup>
                    <FieldLabel>Change Password (leave blank to keep current)</FieldLabel>
                    <StyledInput
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="New password"
                    />
                  </FormGroup>

                  <SubmitBtn type="submit" disabled={updateLoading}>
                    {updateLoading ? 'Saving Changes...' : 'Save Profile Changes'}
                  </SubmitBtn>
                </form>
              </div>
            )}
          </ContentPanel>
        </ProfileLayout>
      </ContentWrapper>
    </ProfilePageContainer>
  );
};

export default Profile;