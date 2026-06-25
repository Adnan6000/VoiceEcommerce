import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import VoiceAssistant from './components/VoiceAssistant';
import CartDrawer from './components/CartDrawer';
import { NotFound404 } from './components/ErrorStates';

const Home = lazy(() => import('./pages/Home'));
const Cart = lazy(() => import('./pages/Cart'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Profile = lazy(() => import('./pages/Profile'));
const OrderTracking = lazy(() => import('./pages/OrderTracking'));
const RefundPolicyPublic = lazy(() => import('./pages/RefundPolicyPublic'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/VerifyEmail'));

const AdminLayout = lazy(() => import('./layouts/AdminLayout'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const AdminProducts = lazy(() => import('./pages/admin/AdminProducts'));
const ProductForm = lazy(() => import('./pages/admin/ProductForm'));
const AdminOrders = lazy(() => import('./pages/admin/AdminOrders'));
const Customers = lazy(() => import('./pages/admin/Customers'));
const Reviews = lazy(() => import('./pages/admin/Reviews'));
const Coupons = lazy(() => import('./pages/admin/Coupons'));
const Categories = lazy(() => import('./pages/admin/AdminCategories'));
const AdminSuppliers = lazy(() => import('./pages/admin/AdminSuppliers'));
const AdminSupport = lazy(() => import('./pages/admin/AdminSupport'));
const AdminDelivery = lazy(() => import('./pages/admin/AdminDelivery'));
const AdminProfitLoss = lazy(() => import('./pages/admin/AdminProfitLoss'));
const AdminMarketing = lazy(() => import('./pages/admin/AdminMarketing'));
const AdminRefunds = lazy(() => import('./pages/admin/AdminRefunds'));
const AdminUsers = lazy(() => import('./pages/admin/AdminUsers'));

const BackgroundScene = lazy(() => import('./components/Scene3D').then(m => ({ default: m.BackgroundScene })));
const GuidedTour = lazy(() => import('./components/GuidedTour'));
const ChatWidget = lazy(() => import('./components/ChatWidget'));

// AdminRoute: Checks if user is admin
const AdminRoute = ({ children }) => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo'));
  const isAdmin = userInfo && (userInfo.isAdmin || userInfo.role === 'admin');
  return isAdmin ? children : <Navigate to="/login" replace />;
};

function App() {
  const [showTour, setShowTour] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const isAdminPath = location.pathname.startsWith('/admin');

  useEffect(() => {
    const tourDone = localStorage.getItem('vocomart_tour_done');
    if (!tourDone) {
      const timer = setTimeout(() => setShowTour(true), 1200);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    const handleVoiceAction = (e) => {
      if (e.detail?.type === 'START_TOUR') {
        setShowTour(true);
      }
    };
    window.addEventListener('voice-action', handleVoiceAction);
    return () => window.removeEventListener('voice-action', handleVoiceAction);
  }, []);

  // Global Axios 401 response interceptor to handle session expiration
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response && error.response.status === 401) {
          localStorage.removeItem('userInfo');
          navigate('/login');
        }
        return Promise.reject(error);
      }
    );
    return () => {
      axios.interceptors.response.eject(interceptor);
    };
  }, [navigate]);

  const routes = (
    <Suspense fallback={<div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '60vh' }}><div className="animate-pulse" style={{ fontSize: '14px', color: '#475569', fontWeight: 600 }}>Loading...</div></div>}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/track" element={<OrderTracking />} />
        <Route path="/refund-policy" element={<RefundPolicyPublic />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/passwordreset/:token" element={<ResetPassword />} />
        <Route path="/verify-email/:token" element={<VerifyEmail />} />

        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<Navigate to="/admin/dashboard" />} />
          <Route path="dashboard"    element={<Dashboard />} />
          <Route path="products"     element={<AdminProducts />} />
          <Route path="products/new" element={<ProductForm />} />
          <Route path="products/:id" element={<ProductForm />} />
          <Route path="orders"       element={<AdminOrders />} />
          <Route path="customers"    element={<Customers />} />
          <Route path="users"        element={<AdminUsers />} />
          <Route path="reviews"      element={<Reviews />} />
          <Route path="coupons"      element={<Coupons />} />
          <Route path="categories"   element={<Categories />} />
          <Route path="suppliers"    element={<AdminSuppliers />} />
          <Route path="support"      element={<AdminSupport />} />
          <Route path="delivery"     element={<AdminDelivery />} />
          <Route path="profit-loss"  element={<AdminProfitLoss />} />
          <Route path="marketing"    element={<AdminMarketing />} />
          <Route path="refunds"      element={<AdminRefunds />} />
        </Route>
        <Route path="*" element={<NotFound404 />} />
      </Routes>
    </Suspense>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[--bg-primary] font-[--font-body] noise-overlay bg-grid">
      {!isAdminPath && (
        <Suspense fallback={null}>
          <BackgroundScene />
        </Suspense>
      )}

      {showTour && (
        <Suspense fallback={null}>
          <GuidedTour onComplete={() => setShowTour(false)} />
        </Suspense>
      )}

      <Suspense fallback={null}>
        <ChatWidget />
      </Suspense>
      <VoiceAssistant />
      <CartDrawer />

      {!isAdminPath && <Navbar />}

      {/* Main content layout separation for Admin Panel */}
      {isAdminPath ? (
        <main className="flex-1 flex flex-col">
          {routes}
        </main>
      ) : (
        <div className="flex-1 flex flex-col pt-28 md:pt-36">
          <main className="flex-1">
            {routes}
          </main>
          <Footer />
        </div>
      )}
    </div>
  );
}

export default App;