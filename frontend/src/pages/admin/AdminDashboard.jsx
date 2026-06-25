import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    TrendingUp, DollarSign, ShoppingCart, Users, Package,
    ArrowUp, ArrowDown, Zap, Clock, Activity, BarChart3, Truck
} from 'lucide-react';

const AdminDashboard = () => {
    const navigate = useNavigate();
    const [stats, setStats] = useState({
        totalSales: 0,
        totalOrders: 0,
        totalUsers: 0,
        totalProducts: 0
    });
    const [loading, setLoading] = useState(true);
    const [recentActivities, setRecentActivities] = useState([]);
    const [revenueData, setRevenueData] = useState([]);
    const [maxRevenue, setMaxRevenue] = useState(0);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                if (!userInfo || !userInfo.token) {
                    navigate('/login');
                    return;
                }
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

                const [ordersRes, usersRes, productsRes] = await Promise.all([
                    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/orders`, config),
                    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users`, config),
                    axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`, config),
                ]);

                const totalSales = ordersRes.data.reduce((sum, order) => sum + order.totalPrice, 0);

                setStats({
                    totalSales,
                    totalOrders: ordersRes.data.length,
                    totalUsers: usersRes.data.length,
                    totalProducts: productsRes.data.length,
                });

                // Calculate last 30 days revenue for the chart
                const last30Days = Array.from({ length: 30 }, (_, i) => {
                    const d = new Date();
                    d.setDate(d.getDate() - i);
                    return {
                        dateStr: d.toLocaleDateString([], { month: 'short', day: 'numeric' }),
                        rawDate: d,
                        amount: 0
                    };
                }).reverse();

                ordersRes.data.forEach(order => {
                    const orderDate = new Date(order.createdAt);
                    last30Days.forEach(day => {
                        if (orderDate.toDateString() === day.rawDate.toDateString()) {
                            day.amount += order.totalPrice;
                        }
                    });
                });

                setRevenueData(last30Days);
                const maxAmt = Math.max(...last30Days.map(d => d.amount), 1000);
                setMaxRevenue(maxAmt);

                // Compile recent activities from orders and users
                const activities = [];

                ordersRes.data.forEach(order => {
                    activities.push({
                        action: `New order placed (Rs. ${order.totalPrice.toLocaleString()})`,
                        time: new Date(order.createdAt),
                        icon: ShoppingCart,
                        color: 'text-blue-400'
                    });
                    if (order.isPaid) {
                        activities.push({
                            action: `Payment received (Rs. ${order.totalPrice.toLocaleString()})`,
                            time: order.paidAt ? new Date(order.paidAt) : new Date(order.createdAt),
                            icon: DollarSign,
                            color: 'text-emerald-400'
                        });
                    }
                    if (order.isDelivered) {
                        activities.push({
                            action: `Order shipped & delivered`,
                            time: order.deliveredAt ? new Date(order.deliveredAt) : new Date(order.createdAt),
                            icon: Truck,
                            color: 'text-cyan-400'
                        });
                    }
                });

                usersRes.data.forEach(user => {
                    activities.push({
                        action: `New user "${user.name}" registered`,
                        time: new Date(user.createdAt),
                        icon: Users,
                        color: 'text-purple-400'
                    });
                });

                // Sort by time descending and take top 5
                const sortedActivities = activities
                    .sort((a, b) => b.time - a.time)
                    .slice(0, 5)
                    .map(act => {
                        const diff = Date.now() - act.time.getTime();
                        let timeStr = '';
                        if (diff < 60000) {
                            timeStr = 'Just now';
                        } else if (diff < 3600000) {
                            const mins = Math.floor(diff / 60000);
                            timeStr = `${mins}m ago`;
                        } else if (diff < 86400000) {
                            const hrs = Math.floor(diff / 3600000);
                            timeStr = `${hrs}h ago`;
                        } else {
                            const days = Math.floor(diff / 86400000);
                            timeStr = `${days}d ago`;
                        }
                        return {
                            action: act.action,
                            time: timeStr,
                            icon: act.icon,
                            color: act.color
                        };
                    });

                if (sortedActivities.length === 0) {
                    setRecentActivities([
                        { action: 'No recent activity recorded', time: '', icon: Activity, color: 'text-white/20' }
                    ]);
                } else {
                    setRecentActivities(sortedActivities);
                }

            } catch (error) {
                console.error("Error fetching stats:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, [navigate]);

    const statCards = [
        {
            label: 'Total Revenue',
            value: `Rs. ${stats.totalSales.toLocaleString()}`,
            icon: DollarSign,
            color: 'from-emerald-400 to-cyan-500',
            bg: 'bg-emerald-400/10',
            border: 'border-emerald-400/20',
            change: '+12.5%',
            up: true
        },
        {
            label: 'Total Orders',
            value: stats.totalOrders,
            icon: ShoppingCart,
            color: 'from-blue-400 to-indigo-500',
            bg: 'bg-blue-400/10',
            border: 'border-blue-400/20',
            change: '+8.2%',
            up: true
        },
        {
            label: 'Total Users',
            value: stats.totalUsers,
            icon: Users,
            color: 'from-purple-400 to-pink-500',
            bg: 'bg-purple-400/10',
            border: 'border-purple-400/20',
            change: '+15.3%',
            up: true
        },
        {
            label: 'Total Products',
            value: stats.totalProducts,
            icon: Package,
            color: 'from-amber-400 to-orange-500',
            bg: 'bg-amber-400/10',
            border: 'border-amber-400/20',
            change: '+5.1%',
            up: true
        },
    ];

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Activity size={32} className="animate-spin text-amber-400" />
            </div>
        );
    }

    const exportSalesCSV = () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/orders`, config)
            .then(res => {
                const orders = res.data;
                let csv = 'Order ID,Customer,Total Price,Status,Paid,Payment Method,Created At\n';
                orders.forEach(o => {
                    csv += `"${o._id}","${o.user?.name || 'Unknown'}","Rs. ${o.totalPrice}","${o.status}","${o.isPaid ? 'Yes' : 'No'}","${o.paymentMethod}","${new Date(o.createdAt).toLocaleDateString()}"\n`;
                });
                const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
                const url = URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.setAttribute('href', url);
                link.setAttribute('download', `vocomart_sales_report_${new Date().toISOString().slice(0,10)}.csv`);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
            })
            .catch(err => {
                console.error(err);
                alert('Failed to export sales CSV');
            });
    };

    const exportEmailsCSV = () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/marketing/emails/export`, {
            headers: { Authorization: `Bearer ${userInfo.token}` },
            responseType: 'blob'
        })
        .then(response => {
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'vocomart_customer_emails.csv');
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        })
        .catch(err => {
            console.error(err);
            alert('Failed to export email CSV');
        });
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6"
            >
                <div>
                    <h1 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
                        <BarChart3 size={28} className="text-[#0F5132]" />
                        Dashboard Overview
                    </h1>
                    <p className="text-[#475569] mt-1 font-medium">Welcome back, Administrator</p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                    <button 
                        onClick={exportSalesCSV}
                        className="btn-primary px-5 py-2.5 flex items-center gap-2 text-sm shadow-md cursor-pointer"
                    >
                        <TrendingUp size={16} />
                        Export Sales CSV
                    </button>
                    <button 
                        onClick={exportEmailsCSV}
                        className="btn-secondary px-5 py-2.5 flex items-center gap-2 text-sm border border-[#E2E8F0] cursor-pointer"
                    >
                        <Users size={16} />
                        Export Customer Emails
                    </button>
                </div>
            </motion.div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {statCards.map((stat, i) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: i * 0.1 }}
                        className="bg-white border border-[#E2E8F0] rounded-[14px] p-[20px] min-h-[120px] shadow-[0_4px_16px_rgba(233,30,99,0.08)] flex flex-col justify-between hover:scale-[1.02] transition-transform"
                    >
                        <div className="flex items-start justify-between">
                            <div className="w-12 h-12 rounded-[12px] bg-[#0F5132] flex items-center justify-center badge text-white">
                                <stat.icon size={22} className="text-white" />
                            </div>
                            <span className="flex items-center gap-1 text-[13px] font-semibold text-[#16a34a] badge bg-[#16a34a]/10 px-2 py-1 rounded-[20px]">
                                {stat.up ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                                {stat.change}
                            </span>
                        </div>
                        <div className="mt-3">
                            <h3 className="text-[28px] font-bold text-[#2D2D2D] leading-none mb-1">{stat.value}</h3>
                            <p className="text-[14px] font-medium text-[#475569]">{stat.label}</p>
                        </div>
                    </motion.div>
                ))}
            </div>

            {/* Charts & Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Dynamic Revenue Chart */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] flex flex-col h-full"
                >
                    <h2 className="text-lg font-bold text-[#2D2D2D] mb-6 flex items-center gap-2">
                        <TrendingUp size={18} className="text-[#0F5132]" />
                        Revenue (Last 30 Days)
                    </h2>
                    <div className="flex-1 min-h-[256px] flex flex-col justify-end bg-[#F8FAFC] rounded-xl border border-[#E2E8F0] p-4 relative">
                        <div className="flex-1 flex items-end gap-1 px-2 pt-6">
                            {revenueData.map((day, idx) => {
                                const percentage = maxRevenue > 0 ? (day.amount / maxRevenue) * 100 : 0;
                                return (
                                    <div key={idx} className="flex-1 flex flex-col items-center gap-2 group h-full justify-end relative">
                                        {/* Tooltip on hover */}
                                        <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-[#2D2D2D] text-white text-[10px] py-1 px-2 rounded-md mb-1 absolute bottom-[105%] left-1/2 -translate-x-1/2 shadow-xl pointer-events-none whitespace-nowrap z-10 font-bold">
                                            {day.dateStr}: Rs. {day.amount.toLocaleString()}
                                        </div>
                                        {/* Bar */}
                                        <div 
                                            style={{ height: `${Math.max(percentage, 4)}%` }}
                                            className="w-full bg-gradient-to-t from-[#0F5132] to-[#064E3B] rounded-t-lg transition-all duration-300 group-hover:brightness-125 shadow-[0_0_8px_rgba(233,30,99,0.15)]"
                                        />
                                    </div>
                                );
                            })}
                        </div>
                        {/* Legend */}
                        <div className="flex justify-between text-[10px] text-[#475569] font-semibold mt-3 pt-2 border-t border-[#E2E8F0]/40">
                            <span>{revenueData[0]?.dateStr}</span>
                            <span>Last 30 Days Daily Sales</span>
                            <span>{revenueData[revenueData.length - 1]?.dateStr}</span>
                        </div>
                    </div>
                </motion.div>

                {/* Recent Activity */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)]"
                >
                    <h2 className="text-lg font-bold text-[#2D2D2D] mb-6 flex items-center gap-2">
                        <Activity size={18} className="text-[#0F5132]" />
                        Recent Activity
                    </h2>
                    <div className="space-y-3">
                        {recentActivities.map((activity, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-3 p-3 rounded-xl hover:bg-[#F8FAFC] transition-colors border border-transparent hover:border-[#E2E8F0]"
                            >
                                <div className="w-10 h-10 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-center badge">
                                    <activity.icon size={16} className="text-[#0F5132]" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-semibold text-[#2D2D2D]">{activity.action}</p>
                                    <p className="text-[11px] text-[#475569] flex items-center gap-1 mt-0.5">
                                        <Clock size={10} /> {activity.time}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default AdminDashboard;