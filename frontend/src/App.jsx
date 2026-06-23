import AdminDashboard from './pages/admin/AdminDashboard';
import ProductForm from './pages/admin/ProductForm';
import AdminLayout from './pages/admin/AdminLayout';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProfitLoss from './pages/admin/AdminProfitLoss';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminDelivery from './pages/admin/AdminDelivery';
import AdminCategories from './pages/admin/AdminCategories';
import AdminRefunds from './pages/admin/AdminRefunds';
import AdminMarketing from './pages/admin/AdminMarketing';
import RefundPolicyPublic from './pages/RefundPolicyPublic';
import React, { useState, useEffect } from 'react';
import Register from './pages/Register';
import Login from './pages/Login';
import Profile from './pages/Profile';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import VerifyEmail from './pages/VerifyEmail';
import { Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import OrderTracking from './pages/OrderTracking';
import SupplierManager from "./components/SupplierManager";
import { BackgroundScene } from './components/Scene3D';
import GuidedTour from './components/GuidedTour';
import ChatWidget from './components/ChatWidget';
import VoiceAssistant from './components/VoiceAssistant';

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
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/product/:id" element={<ProductDetails />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/profile" element={<Profile />} />
      <Route path="/track" element={<OrderTracking />} />
      <Route path="/refund-policy" element={<RefundPolicyPublic />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/passwordreset/:token" element={<ResetPassword />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<AdminDashboard />} />
        <Route path="products" element={<AdminProducts />} />
        <Route path="add-product" element={<ProductForm />} />
        <Route path="edit-product/:id" element={<ProductForm />} />
        <Route path="orders" element={<AdminOrders />} />
        <Route path="suppliers" element={<SupplierManager />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="profit-loss" element={<AdminProfitLoss />} />
        <Route path="coupons" element={<AdminCoupons />} />
        <Route path="delivery" element={<AdminDelivery />} />
        <Route path="categories" element={<AdminCategories />} />
        <Route path="refunds" element={<AdminRefunds />} />
        <Route path="marketing" element={<AdminMarketing />} />
      </Route>
    </Routes>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[--bg-primary] font-[--font-body] noise-overlay bg-grid">
      <BackgroundScene />

      {showTour && <GuidedTour onComplete={() => setShowTour(false)} />}

      {!isAdminPath && <ChatWidget />}
      <VoiceAssistant />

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