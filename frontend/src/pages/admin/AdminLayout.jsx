import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    LayoutDashboard, Package, ShoppingCart, Users, TrendingUp,
    Tags, Truck, Menu, X, Zap, ChevronRight, LogOut, Bell,
    Settings, Home, Search, Command, Folder, RotateCcw, Sparkles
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
            alert(`📢 Real-time Alert: New Order Received!\nID: #${data.orderId.substring(0, 12)}\nAmount: Rs. ${data.totalPrice?.toLocaleString()}\nCustomer: ${data.customerName}`);
        });

        return () => {
            socket.disconnect();
        };
    }, [userInfo]);

    const adminNavItems = [
        { path: '/admin', icon: LayoutDashboard, label: 'Dashboard', exact: true },
        { path: '/admin/products', icon: Package, label: 'Products' },
        { path: '/admin/orders', icon: ShoppingCart, label: 'Orders' },
        { path: '/admin/users', icon: Users, label: 'Users' },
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
                        className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
                    />
                )}
            </AnimatePresence>

            {/* Sidebar */}
            <motion.aside
                initial={false}
                animate={{ x: isMobile ? (sidebarOpen ? 0 : -320) : 0 }}
                className={`fixed lg:sticky top-0 left-0 z-50 lg:z-0 h-screen w-72 bg-[#FDF0F4] border-r border-[#F3C5D0] flex flex-col transition-transform lg:translate-x-0`}
            >
                {/* Logo */}
                <div className="p-6 border-b border-[#F3C5D0]">
                    <Link to="/admin" className="flex items-center gap-3 group">
                        <div className="relative">
                            <div className="absolute inset-0 bg-gradient-to-r from-[#E91E8C] to-[#C9A7D4] rounded-xl blur-md opacity-60" />
                            <div className="relative bg-gradient-to-br from-[#E91E8C] to-[#C2185B] p-2.5 rounded-xl">
                                <Command size={22} className="text-white" />
                            </div>
                        </div>
                        <div>
                            <span className="text-lg font-black text-[#2D2D2D]">VocoMart</span>
                            <span className="block text-[9px] font-bold text-[#E91E8C] tracking-widest uppercase">Admin Panel</span>
                        </div>
                    </Link>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {adminNavItems.map(({ path, icon: Icon, label, exact }) => (
                        <Link
                            key={path}
                            to={path}
                            onClick={() => setSidebarOpen(false)}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${isActive(path, exact)
                                    ? 'bg-[#E91E8C]/15 text-[#E91E8C] border border-[#E91E8C]/20 font-bold'
                                    : 'text-[#7B5C6E] hover:bg-[#E91E8C]/5 hover:text-[#E91E8C]'
                                }`}
                        >
                            <Icon size={18} />
                            <span className="text-sm font-semibold">{label}</span>
                            {isActive(path, exact) && (
                                <ChevronRight size={14} className="ml-auto" />
                            )}
                        </Link>
                    ))}
                </nav>

                {/* Bottom Actions */}
                <div className="p-4 border-t border-[#F3C5D0] space-y-2">
                    <Link
                        to="/"
                        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[#7B5C6E]/60 hover:bg-[#E91E8C]/5 hover:text-[#E91E8C] transition-all text-sm font-semibold"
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
                <header className="sticky top-0 z-30 bg-[#FFF5F7]/80 backdrop-blur-xl border-b border-[#F3C5D0]">
                    <div className="flex items-center justify-between px-4 lg:px-8 h-16">
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setSidebarOpen(!sidebarOpen)}
                                className="lg:hidden p-2 rounded-xl hover:bg-[#E91E8C]/10 text-[#7B5C6E]"
                            >
                                {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                            </button>
                            <div className="hidden sm:flex items-center gap-2 text-sm text-[#E91E8C]">
                                <Zap size={14} className="text-[#E91E8C]" />
                                <span className="font-bold">Admin Dashboard</span>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button className="relative p-2 rounded-xl hover:bg-[#E91E8C]/10 text-[#7B5C6E] hover:text-[#E91E8C] transition-colors">
                                <Bell size={18} />
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#E91E8C] rounded-full" />
                            </button>
                            <Link to="/profile" className="p-2 rounded-xl hover:bg-[#E91E8C]/10 text-[#7B5C6E] hover:text-[#E91E8C] transition-colors">
                                <Settings size={18} />
                            </Link>
                            <div className="flex items-center gap-3 pl-3 border-l border-[#F3C5D0]">
                                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#E91E8C] to-[#C9A7D4] flex items-center justify-center">
                                    <span className="text-xs font-black text-white">
                                        {userInfo?.name?.charAt(0) || 'A'}
                                    </span>
                                </div>
                                <div className="hidden md:block">
                                    <p className="text-xs font-bold text-[#2D2D2D]">{userInfo?.name || 'Admin'}</p>
                                    <p className="text-[10px] text-[#7B5C6E]">Administrator</p>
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