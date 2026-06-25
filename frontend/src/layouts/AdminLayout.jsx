// File: frontend/src/layouts/AdminLayout.jsx
import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import styled from 'styled-components';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Users,
  MessageSquare,
  MessageCircle,
  Tag,
  Folder,
  ChevronLeft,
  ChevronRight,
  LogOut,
  Bell,
  Home,
  Truck,
  TrendingUp,
  Sparkles,
  RotateCcw,
  Settings,
  User
} from 'lucide-react';
import { io } from 'socket.io-client';

const BRAND = {
  primary:   '#F85606',  // orange — CTAs, badges, active states
  navy:      '#1A1A2E',  // admin sidebar, footer
  gold:      '#FFD700',  // stars, highlights
  surface:   '#F8F9FA',  // page background
  white:     '#FFFFFF',  // cards
  success:   '#00B074',
  danger:    '#FF3B3B',
  info:      '#2563EB',
  warning:   '#F59E0B',
  text:      '#1A1A2E',
  muted:     '#6B7280',
  border:    '#E5E7EB',
};

// Styled Components
const AppShell = styled.div`
  display: flex;
  min-height: 100vh;
  background: ${BRAND.surface};
  font-family: 'Inter', sans-serif;
`;

const SidebarWrapper = styled.aside`
  width: ${props => (props.$collapsed ? '64px' : '240px')};
  background: ${BRAND.navy};
  transition: width 0.25s ease;
  overflow: hidden;
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  border-right: 1px solid rgba(255, 255, 255, 0.05);
  z-index: 100;
  
  @media (max-width: 768px) {
    position: fixed;
    height: 100vh;
    left: 0;
    top: 0;
    transform: ${props => (props.$isOpen ? 'translateX(0)' : 'translateX(-100%)')};
    width: 240px;
  }
`;

const SidebarHeader = styled.div`
  padding: 16px;
  display: flex;
  align-items: center;
  gap: 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  height: 64px;
  box-sizing: border-box;
`;

const LogoText = styled.span`
  color: ${BRAND.primary};
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 800;
  font-size: 1.2rem;
  white-space: nowrap;
  opacity: ${props => (props.$collapsed ? 0 : 1)};
  transition: opacity 0.2s ease;
`;

const NavGroup = styled.nav`
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 16px 0;
  flex: 1;
`;

const NavLinkStyled = styled(Link)`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  color: rgba(255, 255, 255, 0.7);
  border-left: 3px solid ${props => (props.$active ? BRAND.primary : 'transparent')};
  background: ${props => (props.$active ? 'rgba(248, 86, 6, 0.12)' : 'transparent')};
  color: ${props => (props.$active ? '#fff' : 'rgba(255, 255, 255, 0.7)')};
  cursor: pointer;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
  }
`;

const NavLabel = styled.span`
  white-space: nowrap;
  opacity: ${props => (props.$collapsed ? 0 : 1)};
  transition: opacity 0.2s ease;
`;

const SidebarFooter = styled.div`
  padding: 12px 16px;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  display: flex;
  justify-content: ${props => (props.$collapsed ? 'center' : 'flex-end')};
  align-items: center;
`;

const CollapseBtn = styled.button`
  background: transparent;
  border: none;
  color: rgba(255, 255, 255, 0.6);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 8px;
  border-radius: 4px;
  transition: transform 0.25s ease;
  
  &:hover {
    background: rgba(255, 255, 255, 0.05);
    color: #fff;
  }
`;

const MainLayoutWrapper = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
`;

const TopBar = styled.header`
  height: 64px;
  background: #fff;
  border-bottom: 1px solid ${BRAND.border};
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  position: sticky;
  top: 0;
  z-index: 99;
`;

const TopBarLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const MobileMenuBtn = styled.button`
  display: none;
  background: transparent;
  border: none;
  cursor: pointer;
  
  @media (max-width: 768px) {
    display: flex;
    align-items: center;
    justify-content: center;
  }
`;

const TopBarRight = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const NotificationBtn = styled.button`
  background: transparent;
  border: none;
  color: ${BRAND.muted};
  cursor: pointer;
  position: relative;
  padding: 8px;
  border-radius: 50%;
  
  &:hover {
    background: #f0f0f0;
  }
`;

const NotificationBadge = styled.span`
  position: absolute;
  top: 6px;
  right: 6px;
  width: 8px;
  height: 8px;
  background: ${BRAND.primary};
  border-radius: 50%;
  
  ${props => props.$count && `
    width: auto;
    min-width: 18px;
    height: 18px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 700;
    color: white;
    padding: 0 4px;
  `}
`;

const NotificationDropdown = styled.div`
  position: absolute;
  top: 100%;
  right: 0;
  margin-top: 8px;
  width: 380px;
  max-height: 500px;
  background: white;
  border-radius: 8px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.15);
  z-index: 1000;
  overflow-y: auto;
  display: ${props => props.$isOpen ? 'block' : 'none'};
  
  @media (max-width: 480px) {
    width: calc(100vw - 40px);
    right: auto;
    left: 20px;
  }
`;

const NotificationHeader = styled.div`
  padding: 12px 16px;
  border-bottom: 1px solid #e0e0e0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #f9f9f9;
`;

const NotificationItem = styled.div`
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  display: flex;
  gap: 12px;
  background: ${props => props.$read ? 'transparent' : '#f5f5f5'};
  transition: all 0.2s ease;
  
  &:hover {
    background: #f0f0f0;
  }
  
  &:last-child {
    border-bottom: none;
  }
`;

const NotificationIcon = styled.div`
  flex-shrink: 0;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: ${props => props.$type === 'order' ? '#dbeafe' : '#fef3c7'};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
`;

const NotificationContent = styled.div`
  flex: 1;
  min-width: 0;
`;

const NotificationTitle = styled.h4`
  font-size: 13px;
  font-weight: 600;
  color: ${BRAND.text};
  margin: 0 0 4px 0;
`;

const NotificationMessage = styled.p`
  font-size: 12px;
  color: #666;
  margin: 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const NotificationTime = styled.span`
  font-size: 11px;
  color: #999;
  margin-top: 4px;
`;

const EmptyNotification = styled.div`
  padding: 40px 20px;
  text-align: center;
  color: #999;
  font-size: 13px;
`;

const UserMenuContainer = styled.div`
  position: relative;
  cursor: pointer;
`;

const AdminAvatar = styled.div`
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: ${BRAND.navy};
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 14px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
`;

const AvatarDropdown = styled.div`
  position: absolute;
  top: 48px;
  right: 0;
  background: #fff;
  border: 1px solid ${BRAND.border};
  border-radius: 8px;
  width: 160px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  display: ${props => (props.$isOpen ? 'block' : 'none')};
  overflow: hidden;
`;

const DropdownItem = styled.button`
  width: 100%;
  padding: 10px 16px;
  text-align: left;
  background: transparent;
  border: none;
  font-size: 14px;
  color: ${BRAND.text};
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  
  &:hover {
    background: ${BRAND.surface};
    color: ${BRAND.primary};
  }
`;

const ContentArea = styled.main`
  flex: 1;
  padding: 24px;
  overflow-y: auto;
  
  @media (max-width: 768px) {
    padding: 16px;
  }
`;

const MobileOverlay = styled.div`
  display: none;
  @media (max-width: 768px) {
    display: ${props => (props.$isOpen ? 'block' : 'none')};
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    backdrop-filter: blur(4px);
    z-index: 90;
  }
`;

const AdminLayout = () => {
  const [collapsed, setCollapsed] = useState(() => {
    return localStorage.getItem('adminSidebarCollapsed') === 'true';
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  
  const location = useLocation();
  const navigate = useNavigate();
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  useEffect(() => {
    if (!userInfo || !userInfo.isAdmin) {
      navigate('/login');
    }
  }, [userInfo, navigate]);

  // Real-time socket notification alert
  useEffect(() => {
    if (!userInfo || !userInfo.isAdmin) return;
    const socket = io(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000');
    
    socket.on('connect', () => {
      socket.emit('join_room', 'admin_alerts');
    });

    socket.on('new_order_alert', (data) => {
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
        audio.play();
      } catch (e) {
        console.log('Audio playback blocked:', e);
      }

      const newNotification = {
        id: data.orderId,
        type: 'order',
        title: 'New Order Received',
        message: `Order #${data.orderId.substring(0, 12)} from ${data.customerName}`,
        amount: data.totalPrice?.toLocaleString(),
        timestamp: new Date(),
        read: false
      };

      setNotifications(prev => [newNotification, ...prev.slice(0, 19)]);
      setUnreadCount(prev => prev + 1);
    });

    socket.on('new_support_message', (data) => {
      if (window.location.pathname.startsWith('/admin/support')) return;
      try {
        const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
        audio.play();
      } catch (e) {}

      const newNotification = {
        id: Math.random().toString(36),
        type: 'message',
        title: 'New Support Message',
        message: `From ${data.sender?.name || 'Customer'}: "${data.message}"`,
        timestamp: new Date(),
        read: false
      };

      setNotifications(prev => [newNotification, ...prev.slice(0, 19)]);
      setUnreadCount(prev => prev + 1);
    });

    socket.on('notification', (data) => {
      const newNotification = {
        id: Math.random().toString(36),
        type: data.type === 'NEW_ORDER' ? 'order' : 'info',
        title: data.type === 'NEW_ORDER' ? 'Order Update' : 'Notification',
        message: data.message,
        timestamp: new Date(),
        read: false
      };
      setNotifications(prev => [newNotification, ...prev.slice(0, 19)]);
      setUnreadCount(prev => prev + 1);
    });

    return () => {
      socket.disconnect();
    };
  }, [userInfo]);

  const markNotificationsAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const toggleSidebar = () => {
    const nextState = !collapsed;
    setCollapsed(nextState);
    localStorage.setItem('adminSidebarCollapsed', String(nextState));
  };

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
  };

  const navItems = [
    { path: '/', icon: Home, label: 'Preview Homepage' },
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/products', icon: Package, label: 'Products' },
    { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
    { path: '/admin/customers', icon: Users, label: 'Customers' },
    { path: '/admin/profit-loss', icon: TrendingUp, label: 'Profit & Loss' },
    { path: '/admin/reviews', icon: MessageSquare, label: 'Reviews' },
    { path: '/admin/coupons', icon: Tag, label: 'Coupons' },
    { path: '/admin/categories', icon: Folder, label: 'Categories' },
    { path: '/admin/suppliers', icon: Truck, label: 'Suppliers' },
    { path: '/admin/delivery', icon: Truck, label: 'Delivery' },
    { path: '/admin/marketing', icon: Sparkles, label: 'Marketing' },
    { path: '/admin/refunds', icon: RotateCcw, label: 'Refunds' },
    { path: '/admin/support', icon: MessageCircle, label: 'Support' }
  ];

  const getInitials = (name) => {
    if (!name) return 'A';
    const parts = name.split(' ');
    if (parts.length > 1) {
      return (parts[0].charAt(0) + parts[1].charAt(0)).toUpperCase();
    }
    return parts[0].charAt(0).toUpperCase();
  };

  return (
    <AppShell>
      <MobileOverlay $isOpen={mobileOpen} onClick={() => setMobileOpen(false)} />
      
      <SidebarWrapper $collapsed={collapsed} $isOpen={mobileOpen}>
        <div>
          <SidebarHeader style={{ gap: collapsed ? '0' : '12px', justifyContent: collapsed ? 'center' : 'flex-start' }}>
            <div style={{ position: 'relative', width: '32px', height: '32px', borderRadius: '8px', overflow: 'hidden', border: '1px solid rgba(255, 255, 255, 0.15)', flexShrink: 0 }}>
              <div style={{ position: 'absolute', inset: 0, backgroundColor: BRAND.primary, opacity: '0.1' }} />
              <img 
                src="/logo.png" 
                alt="Logo" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
              />
            </div>
            {!collapsed && (
              <div style={{ display: 'flex', flexDirection: 'column', lineHeight: '1.1' }}>
                <span style={{ fontSize: '15px', fontWeight: '900', color: '#fff', letterSpacing: '-0.5px' }}>
                  Voco<span style={{ color: BRAND.primary }}>Mart</span>
                </span>
                <span style={{ fontSize: '7px', fontWeight: '800', letterSpacing: '1px', textTransform: 'uppercase', color: BRAND.primary, marginTop: '2px' }}>
                  Premium Store
                </span>
              </div>
            )}
          </SidebarHeader>
          
          <NavGroup>
            {navItems.map((item) => {
              const active = item.path === '/' 
                ? location.pathname === '/' 
                : location.pathname.startsWith(item.path);
              const Icon = item.icon;
              return (
                <NavLinkStyled 
                  key={item.path} 
                  to={item.path} 
                  $active={active}
                  onClick={() => setMobileOpen(false)}
                >
                  <Icon size={18} />
                  <NavLabel $collapsed={collapsed}>{item.label}</NavLabel>
                </NavLinkStyled>
              );
            })}
          </NavGroup>
        </div>
        
        <SidebarFooter $collapsed={collapsed}>
          <CollapseBtn onClick={toggleSidebar}>
            {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
          </CollapseBtn>
        </SidebarFooter>
      </SidebarWrapper>
      
      <MainLayoutWrapper>
        <TopBar>
          <TopBarLeft>
            <MobileMenuBtn onClick={() => setMobileOpen(!mobileOpen)}>
              <span style={{ fontSize: '24px', fontWeight: 'bold' }}>☰</span>
            </MobileMenuBtn>
            <h1 style={{ fontSize: '18px', fontWeight: '700', color: BRAND.text }}>
              Store Management
            </h1>
          </TopBarLeft>
          
          <TopBarRight>
            <UserMenuContainer style={{ position: 'relative' }}>
              <NotificationBtn onClick={() => {
                setNotificationsOpen(!notificationsOpen);
                if (!notificationsOpen) markNotificationsAsRead();
              }}>
                <Bell size={18} />
                {unreadCount > 0 && (
                  <NotificationBadge $count={unreadCount}>
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </NotificationBadge>
                )}
              </NotificationBtn>
              
              <NotificationDropdown $isOpen={notificationsOpen}>
                <NotificationHeader>
                  <span style={{ fontWeight: '600', fontSize: '14px' }}>Notifications</span>
                  {notifications.length > 0 && (
                    <button
                      onClick={clearNotifications}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: BRAND.primary,
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}
                    >
                      Clear All
                    </button>
                  )}
                </NotificationHeader>
                
                {notifications.length === 0 ? (
                  <EmptyNotification>No new notifications</EmptyNotification>
                ) : (
                  notifications.map(notif => (
                    <NotificationItem key={notif.id} $read={notif.read}>
                      <NotificationIcon $type={notif.type}>
                        {notif.type === 'order' ? '🛒' : '📢'}
                      </NotificationIcon>
                      <NotificationContent>
                        <NotificationTitle>{notif.title}</NotificationTitle>
                        <NotificationMessage>{notif.message}</NotificationMessage>
                        {notif.amount && (
                          <NotificationMessage>
                            Amount: Rs. {notif.amount}
                          </NotificationMessage>
                        )}
                        <NotificationTime>
                          {notif.timestamp.toLocaleTimeString()}
                        </NotificationTime>
                      </NotificationContent>
                    </NotificationItem>
                  ))
                )}
              </NotificationDropdown>
            </UserMenuContainer>
            
            <UserMenuContainer onClick={() => setDropdownOpen(!dropdownOpen)}>
              <AdminAvatar>{getInitials(userInfo?.name)}</AdminAvatar>
              <AvatarDropdown $isOpen={dropdownOpen}>
                <DropdownItem as={Link} to="/profile" style={{ textDecoration: 'none' }}>
                  <User size={16} />
                  My Profile
                </DropdownItem>
                <DropdownItem as={Link} to="/admin/dashboard" style={{ textDecoration: 'none' }}>
                  <Settings size={16} />
                  Admin Settings
                </DropdownItem>
                <DropdownItem onClick={handleLogout}>
                  <LogOut size={16} />
                  Logout
                </DropdownItem>
              </AvatarDropdown>
            </UserMenuContainer>
          </TopBarRight>
        </TopBar>
        
        <ContentArea>
          <Outlet />
        </ContentArea>
      </MainLayoutWrapper>
    </AppShell>
  );
};

export default AdminLayout;
