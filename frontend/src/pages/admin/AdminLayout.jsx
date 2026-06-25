import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, Package, ShoppingCart, Users, TrendingUp,
    Tags, Truck, Menu, X, Zap, ChevronRight, LogOut, Bell,
    Settings, Home, Search, Command, Folder, RotateCcw, Sparkles, MessageSquare
} from 'lucide-react';
import { io } from 'socket.io-client';

const AdminLayout = () => {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);
    const location = useLocation();
    const navigate = useNavigate();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        if (!userInfo || !userInfo.isAdmin) {
            navigate('/login');
        }
    }, [userInfo, navigate]);

    useEffect(() => {
        const handleResize = () => {
            setIsMobile(window.innerWidth < 1024);
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    const [notifications, setNotifications] = useState([]);
    const [showNotifDropdown, setShowNotifDropdown] = useState(false);

    // Real-time socket notification logic for admins
    useEffect(() => {
        if (!userInfo || !userInfo.isAdmin) return;
        const socket = io(import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000');
        
        socket.on('connect', () => {
            console.log('Admin socket connected');
            socket.emit('join_room', 'admin_alerts');
        });

        socket.on('new_order_alert', (data) => {
            try {
                // Play notification alert sound
                const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
                audio.play();
            } catch (e) {
                console.log('Audio playback block or fail:', e);
            }
            setNotifications(prev => [
                {
                    id: Math.random().toString(),
                    type: 'order',
                    title: 'New Order Received',
                    message: `Order #${data.orderId.substring(0, 8)} - Rs. ${data.totalPrice?.toLocaleString()} by ${data.customerName}`,
                    time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                },
                ...prev
            ]);
        });

        socket.on('new_support_message', (data) => {
            try {
                const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/2869/2869-84.wav');
                audio.play();
            } catch (e) {
                console.log('Audio playback fail:', e);
            }
            // Only alert if they are not actively on the support chat page
            if (!window.location.pathname.startsWith('/admin/support')) {
                setNotifications(prev => [
                    {
                        id: Math.random().toString(),
                        type: 'message',
                        title: 'New Support Message',
                        message: `From ${data.sender?.name || 'Customer'}: "${data.message}"`,
                        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                    },
                    ...prev
                ]);
            }
        });

        return () => {
            socket.disconnect();
        };
    }, [userInfo]);

    const adminNavItems = [
        { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
        { path: '/admin/products', icon: Package, label: 'Products' },
        { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
        { path: '/admin/support', icon: MessageSquare, label: 'Support Chat' },
        { path: '/admin/customers', icon: Users, label: 'Customers' },
        { path: '/admin/profit-loss', icon: TrendingUp, label: 'Profit & Loss' },
        { path: '/admin/coupons', icon: Tags, label: 'Coupons' },
        { path: '/admin/delivery', icon: Truck, label: 'Delivery' },
        { path: '/admin/suppliers', icon: Command, label: 'Suppliers' },
        { path: '/admin/categories', icon: Folder, label: 'Categories' },
        { path: '/admin/refunds', icon: RotateCcw, label: 'Refunds' },
        { path: '/admin/marketing', icon: Sparkles, label: 'Marketing' },
    ];

    const isActive = (path, exact) => {
        if (exact) return location.pathname === path;
        return location.pathname.startsWith(path);
    };

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    return (
        <div className="min-h-screen flex">
            {/* Mobile Overlay */}
            <AnimatePresence>
                {sidebarOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                initial={{ x: isMobile ? -280 : 0 }}
                animate={{ x: 0 }}
                className={`fixed lg:sticky top-0 left-0 h-screen w-[280px] bg-[#FFFFFF] border-r border-[#E2E8F0] flex flex-col z-50 transition-all ${
                    sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
                }`}
            >
                <div className="p-6 border-b border-[#E2E8F0]">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#0F5132] to-[#D97706] flex items-center justify-center shadow-lg shadow-[#0F5132]/10">
                            <span className="text-lg font-black text-white italic">V</span>
                        </div>
                        <div>
                            <h1 className="text-base font-extrabold text-[#2D2D2D] leading-none">VocoMart</h1>
                            <span className="text-[10px] font-bold text-[#D97706] tracking-wider uppercase">Portal</span>
                        </div>
                        <button
                            onClick={() => setSidebarOpen(false)}
                            className="lg:hidden ml-auto p-1.5 rounded-lg hover:bg-red-50 text-red-500"
                        >
                            <X size={18} />
                        </button>
                    </div>
                </div>

                {/* Nav Items */}
                <nav className="flex-1 overflow-y-auto p-4 space-y-1">
                    {adminNavItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={() => isMobile && setSidebarOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group text-sm font-semibold ${
                                isActive(item.path, item.exact)
                                    ? 'bg-[#0F5132] text-white shadow-md shadow-[#0F5132]/25'
                                    : 'text-[#475569] hover:bg-[#0F5132]/5 hover:text-[#0F5132]'
                            }`}
                        >
                            <item.icon size={18} className={isActive(item.path, item.exact) ? 'text-white' : 'text-[#475569]/70 group-hover:text-[#0F5132]'} />
                            <span>{item.label}</span>
                            {isActive(item.path, item.exact) && (
                                <ChevronRight size={14} className="ml-auto" />
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Bottom Actions */}
                <div className="p-4 border-t border-[#E2E8F0] space-y-2">
                    <Link
                        to="/"
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[#475569]/60 hover:bg-[#0F5132]/5 hover:text-[#0F5132] transition-all text-sm font-semibold"
                    >
                        <Home size={16} />
                        <span>Back to Store</span>
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-500/80 hover:bg-red-500/10 hover:text-red-600 transition-all text-sm w-full font-semibold"
                    >
                        <LogOut size={16} />
                        <span>Logout</span>
                    </button>
                </div>
            </motion.aside>

            {/* Main Content */}
            <div className="flex-1 min-w-0">
                {/* Top Bar */}
                <header className="sticky top-0 z-30 bg-[#F8FAFC]/80 backdrop-blur-xl border-b border-[#E2E8F0]">
                    <div className="flex items-center justify-between px-4 lg:px-8 h-16">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="lg:hidden p-2 rounded-xl hover:bg-[#0F5132]/10 text-[#475569]"
                            >
                                <Menu size={20} />
                            </button>
                            <div className="hidden sm:flex items-center gap-2 text-sm text-[#0F5132]">
                                <Zap size={14} className="text-[#0F5132]" />
                                <span className="font-bold">Admin Dashboard</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 relative">
                            <button
                                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                                className="relative p-2 rounded-xl hover:bg-[#0F5132]/10 text-[#475569] hover:text-[#0F5132] transition-colors"
                            >
                                <Bell size={18} />
                                {notifications.length > 0 && (
                                    <span className="absolute top-1 right-1 w-4 h-4 bg-[#D97706] text-white text-[9px] font-black rounded-full flex items-center justify-center animate-bounce">
                                        {notifications.length}
                                    </span>
                                )}
                            </button>

                            {/* Notifications Dropdown */}
                            <AnimatePresence>
                                {showNotifDropdown && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 10 }}
                                        className="absolute right-0 top-12 w-80 bg-white border border-[#E2E8F0] rounded-2xl shadow-xl z-50 p-4"
                                    >
                                        <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                                            <h3 className="font-bold text-sm text-[#2D2D2D]">Alert Notifications</h3>
                                            {notifications.length > 0 && (
                                                <button
                                                    onClick={() => setNotifications([])}
                                                    className="text-xs text-red-500 hover:underline"
                                                >
                                                    Clear All
                                                </button>
                                            )}
                                        </div>
                                        <div className="max-h-60 overflow-y-auto py-2 space-y-2 mt-1">
                                            {notifications.length === 0 ? (
                                                <p className="text-xs text-center text-[#475569]/60 py-4">No new notifications</p>
                                            ) : (
                                                notifications.map(n => (
                                                    <div key={n.id} className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0]/50 hover:bg-[#0F5132]/5 transition-colors">
                                                        <div className="flex justify-between items-start">
                                                            <span className="text-xs font-black text-[#0F5132]">{n.title}</span>
                                                            <span className="text-[9px] text-[#475569]/50">{n.time}</span>
                                                        </div>
                                                        <p className="text-[11px] text-[#475569] mt-1">{n.message}</p>
                                                    </div>
                                                ))
                                            )}
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <Link to="/profile" className="p-2 rounded-xl hover:bg-[#0F5132]/10 text-[#475569] hover:text-[#0F5132] transition-colors">
                                <Settings size={18} />
                            </Link>
                            <div className="flex items-center gap-3 pl-3 border-l border-[#E2E8F0]">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#0F5132] to-[#D97706] flex items-center justify-center">
                                    <span className="text-xs font-black text-white">
                                        {userInfo?.name?.charAt(0) || 'A'}
                                    </span>
                                </div>
                                <div className="hidden md:block">
                                    <p className="text-xs font-bold text-[#2D2D2D]">{userInfo?.name || 'Admin'}</p>
                                    <p className="text-[10px] text-[#475569]">Administrator</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <main className="p-4 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
};

export default AdminLayout;