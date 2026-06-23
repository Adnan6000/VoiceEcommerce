import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import {
  User, Package, LogOut, CheckCircle, Clock, Shield,
  MapPin, Phone, Mail, Calendar, ChevronRight, ShoppingBag, Settings
} from 'lucide-react';
import SEO from '../components/SEO';
import { motion, AnimatePresence } from 'framer-motion';

const Profile = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('orders');
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  
  let userInfo = {};
  try {
    const stored = localStorage.getItem('userInfo');
    if (stored && stored !== 'undefined') {
      userInfo = JSON.parse(stored);
    }
  } catch (error) {
    console.error("Error parsing userInfo:", error);
  }

  // Form states
  const [name, setName] = useState(userInfo.name || '');
  const [email, setEmail] = useState(userInfo.email || '');
  const [phone, setPhone] = useState(userInfo.phone || '');
  const [shippingAddress, setShippingAddress] = useState(userInfo.shippingAddress || '');
  const [password, setPassword] = useState('');
  const [updateLoading, setUpdateLoading] = useState(false);
  const [updateSuccess, setUpdateSuccess] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    if (!userInfo || !userInfo.token) {
      navigate('/login');
      return;
    }

    const fetchMyOrders = async () => {
      try {
        const config = {
          headers: {
            Authorization: `Bearer ${userInfo.token}`
          }
        };

        const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/orders/myorders`, config);
        setOrders(data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching orders:", error);
        setLoading(false);
      }
    };

    fetchMyOrders();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem('userInfo');
    navigate('/login');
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
      setTimeout(() => setUpdateSuccess(false), 3000);
    } catch (error) {
      alert(error.response?.data?.message || 'Update failed');
    } finally {
      setUpdateLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Delivered': return 'text-green-400 bg-green-400/10 border-green-400/20';
      case 'Processing': return 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20';
      case 'Shipped': return 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20';
      default: return 'text-white/30 bg-white/5 border-white/10';
    }
  };

  if (!userInfo || !userInfo.token) return null;

  return (
    <div className="w-full">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <SEO title="My Profile" description="View your VocoMart order history and account details." keywords="profile, orders, vocomart account" />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

          {/* Left Sidebar - User Info */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1"
          >
            <div className="glass-card p-6 text-center sticky top-28">
              <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-cyan-500/20">
                <User size={36} className="text-white" />
              </div>
              <h2 className="text-xl font-black text-white">{userInfo.name}</h2>
              <p className="text-white/30 text-xs mt-1 mb-4">{userInfo.email}</p>

              {userInfo.isAdmin && (
                <span className="inline-flex items-center gap-1 bg-amber-400/10 text-amber-400 px-3 py-1 rounded-full text-[10px] font-bold border border-amber-400/20 mb-4">
                  <Shield size={10} /> Admin Account
                </span>
              )}

              <div className="border-t border-white/10 pt-4 mt-4 space-y-2">
                <div className="flex items-center gap-2 text-xs text-white/30">
                  <Mail size={12} className="text-cyan-400" />
                  {userInfo.email}
                </div>
                {userInfo.phone && (
                  <div className="flex items-center gap-2 text-xs text-white/30">
                    <Phone size={12} className="text-cyan-400" />
                    {userInfo.phone}
                  </div>
                )}
                <div className="flex items-center gap-2 text-xs text-white/30">
                  <Calendar size={12} className="text-cyan-400" />
                  Member since {new Date(userInfo.createdAt || Date.now()).getFullYear()}
                </div>
              </div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl font-bold transition-all text-sm mt-4 border ${
                  activeTab === 'settings'
                    ? 'bg-cyan-400/20 text-cyan-400 border-cyan-400/20'
                    : 'bg-white/5 text-white/50 hover:bg-white/10 border-white/10'
                }`}
              >
                <Settings size={16} /> Account Settings
              </motion.button>

              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 py-2.5 rounded-xl font-bold transition-colors text-sm border border-red-500/10 mt-2"
              >
                <LogOut size={16} /> Logout
              </motion.button>
            </div>
          </motion.div>

          {/* Right Content */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-3"
          >
            {/* Tabs */}
            <div className="flex gap-2 mb-6">
              <button
                type="button"
                onClick={() => setActiveTab('orders')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === 'orders'
                    ? 'bg-cyan-400/20 text-cyan-400 border border-cyan-400/20'
                    : 'bg-white/5 text-white/30 border border-white/10 hover:text-white/60'
                }`}
              >
                <Package size={16} /> Order History
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('settings')}
                className={`flex items-center gap-2 px-6 py-3 rounded-xl text-sm font-bold transition-all ${
                  activeTab === 'settings'
                    ? 'bg-cyan-400/20 text-cyan-400 border border-cyan-400/20'
                    : 'bg-white/5 text-white/30 border border-white/10 hover:text-white/60'
                }`}
              >
                <Settings size={16} /> Account Settings
              </button>
            </div>

            {activeTab === 'orders' && (
              <div>
                <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-3">
                  <Package className="text-cyan-400" size={24} /> Order History
                </h2>

                {loading ? (
                  <div className="space-y-4">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="skeleton-card p-6">
                        <div className="skeleton h-4 w-48 rounded mb-3" />
                        <div className="skeleton h-6 w-32 rounded mb-2" />
                        <div className="skeleton h-3 w-24 rounded" />
                      </div>
                    ))}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="glass-card p-16 text-center mb-6">
                    <div className="w-20 h-20 bg-cyan-400/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
                      <ShoppingBag size={40} className="text-cyan-400/40" />
                    </div>
                    <h3 className="text-xl font-bold text-white mb-3">No orders yet</h3>
                    <p className="text-white/30 text-sm mb-6">Start shopping to see your order history here.</p>
                    <motion.button
                      whileTap={{ scale: 0.95 }}
                      onClick={() => navigate('/')}
                      className="btn-primary px-8 py-3"
                    >
                      Start Shopping
                    </motion.button>
                  </div>
                ) : (
                  <div className="space-y-4">
                     {orders.map((order, index) => {
                       if (!order) return null;
                       return (
                        <motion.div
                          key={order._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className="glass-card p-6 hover:border-cyan-500/20 transition-all group cursor-pointer"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <p className="text-[10px] text-white/20 font-mono tracking-wider uppercase">
                                  ORDER #{order._id?.substring(0, 12)}
                                </p>
                                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${order.isDelivered ? getStatusColor('Delivered') : getStatusColor('Processing')
                                  }`}>
                                  {order.isDelivered ? (
                                    <><CheckCircle size={12} /> Delivered</>
                                  ) : (
                                    <><Clock size={12} /> Processing</>
                                  )}
                                </span>
                              </div>
  
                              <p className="text-2xl font-black grad-text mb-1">
                                Rs. {order.totalPrice?.toLocaleString()}
                              </p>
  
                              <p className="text-xs text-white/30">
                                {order.createdAt ? new Date(order.createdAt).toLocaleDateString('en-US', {
                                  year: 'numeric', month: 'long', day: 'numeric',
                                  hour: '2-digit', minute: '2-digit'
                                }) : 'Date N/A'}
                              </p>
  
                              {order.trackingId && (
                                <div className="mt-3 flex flex-wrap gap-2 items-center">
                                  <div className="inline-flex items-center gap-2 bg-cyan-400/5 border border-cyan-400/10 px-3 py-1.5 rounded-lg">
                                    <Package size={12} className="text-cyan-400" />
                                    <span className="text-[10px] text-white/40">
                                      {order.courierService}: <span className="font-mono text-white font-bold tracking-widest">{order.trackingId}</span>
                                    </span>
                                  </div>
                                  <Link
                                    to={`/track?id=${order._id}`}
                                    className="text-[10px] bg-cyan-400/10 border border-cyan-400/20 hover:bg-cyan-400 hover:text-black text-cyan-400 px-3 py-1.5 rounded-lg transition-all font-bold uppercase tracking-wider"
                                  >
                                    Track Shipment
                                  </Link>
                                </div>
                              )}
                            </div>
  
                            <motion.button
                              onClick={() => setExpandedOrderId(expandedOrderId === order._id ? null : order._id)}
                              whileHover={{ x: 3 }}
                              className="flex items-center gap-1 text-xs text-cyan-400/60 group-hover:text-cyan-400 transition-colors font-medium"
                            >
                              {expandedOrderId === order._id ? 'Hide Details' : 'View Details'} <ChevronRight size={14} className={expandedOrderId === order._id ? 'rotate-90 transition-transform' : 'transition-transform'} />
                            </motion.button>
                          </div>
  
                          {/* Order Details Expansion */}
                          <AnimatePresence>
                            {expandedOrderId === order._id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden mt-4 pt-4 border-t border-white/10"
                              >
                                <h4 className="text-xs font-bold text-white/50 mb-3 uppercase tracking-wider">Order Items</h4>
                                <div className="space-y-3">
                                  {(order.items || order.orderItems)?.map((item, i) => (
                                    <div key={i} className="flex items-center gap-4 bg-white/5 p-3 rounded-xl">
                                      <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-cover bg-black/50" />
                                      <div className="flex-1">
                                        <p className="text-sm font-bold text-white">{item.name}</p>
                                        <p className="text-[10px] text-white/40">Qty: {item.qty} {item.color ? `| Color: ${item.color}` : ''} {item.size ? `| Size: ${item.size}` : ''}</p>
                                      </div>
                                      <p className="text-sm font-bold text-cyan-400">Rs. {(item.price ?? item.priceAtPurchase)?.toLocaleString()}</p>
                                    </div>
                                  ))}
                                </div>
                                <div className="mt-4 pt-3 border-t border-white/5 flex justify-between text-xs">
                                  <span className="text-white/40">Shipping Address</span>
                                  <span className="text-white/80 text-right max-w-[200px]">
                                    {order.shippingAddress ? `${order.shippingAddress.address || ''}, ${order.shippingAddress.city || ''}` : 'N/A'}
                                  </span>
                                </div>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>
                       );
                     })}
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div className="glass-card p-8">
                <h2 className="text-2xl font-black text-white mb-6">Account Settings</h2>
                <form onSubmit={handleUpdateProfile} className="space-y-6">
                  <div>
                    <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">Full Name</label>
                    <input type="text" className="input-dark" value={name} onChange={e => setName(e.target.value)} required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">Email Address</label>
                    <input type="email" className="input-dark" value={email} onChange={e => setEmail(e.target.value)} required />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">Phone Number</label>
                    <input type="tel" className="input-dark" placeholder="+92 300 0000000" value={phone} onChange={e => setPhone(e.target.value)} />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">Shipping Address</label>
                    <textarea className="input-dark" rows="3" placeholder="Enter your default shipping address" value={shippingAddress} onChange={e => setShippingAddress(e.target.value)}></textarea>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-white/40 uppercase tracking-wider mb-2 block">New Password (Optional)</label>
                    <input type="password" className="input-dark" placeholder="Leave blank to keep current" value={password} onChange={e => setPassword(e.target.value)} />
                  </div>
                  
                  {updateSuccess && (
                    <div className="bg-green-500/10 border border-green-500/20 text-green-400 text-sm p-3 rounded-xl flex items-center gap-2">
                      <CheckCircle size={16} /> Profile updated successfully!
                    </div>
                  )}

                  <button type="submit" disabled={updateLoading} className="btn-primary px-8 py-3 text-sm font-bold w-full sm:w-auto">
                    {updateLoading ? 'Saving...' : 'Save Changes'}
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Profile;