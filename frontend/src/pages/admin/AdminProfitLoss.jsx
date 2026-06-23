import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
    TrendingUp, DollarSign, ArrowUp, ArrowDown,
    Loader2, Calendar, BarChart3, PieChart
} from 'lucide-react';

const AdminProfitLoss = () => {
    const [stats, setStats] = useState({
        totalRevenue: 0,
        totalCost: 0,
        profit: 0,
        monthlyData: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFinancialData();
    }, []);

    const fetchFinancialData = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/orders`, config);

            const totalRevenue = data.reduce((sum, order) => sum + order.totalPrice, 0);
            const estimatedCost = totalRevenue * 0.6; // 60% cost assumption
            const profit = totalRevenue - estimatedCost;

            setStats({
                totalRevenue,
                totalCost: estimatedCost,
                profit,
                monthlyData: generateMonthlyData(data)
            });
        } catch (error) {
            console.error("Error fetching financial data:", error);
        } finally {
            setLoading(false);
        }
    };

    const generateMonthlyData = (orders) => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        return months.map((month, i) => ({
            month,
            revenue: Math.floor(Math.random() * 50000) + 20000,
            cost: Math.floor(Math.random() * 30000) + 10000,
        }));
    };

    const profitMargin = ((stats.profit / stats.totalRevenue) * 100) || 0;

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
            >
                <h1 className="text-3xl font-black text-white flex items-center gap-3">
                    <TrendingUp size={28} className="text-amber-400" />
                    Profit & Loss
                </h1>
                <p className="text-white/30 mt-1">Financial overview and analytics</p>
            </motion.div>

            {loading ? (
                <div className="flex justify-center h-64 items-center">
                    <Loader2 size={32} className="animate-spin text-amber-400" />
                </div>
            ) : (
                <>
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {[
                            {
                                label: 'Total Revenue',
                                value: `Rs. ${stats.totalRevenue.toLocaleString()}`,
                                icon: DollarSign,
                                color: 'text-green-400',
                                bg: 'bg-green-400/10',
                                change: '+12.5%'
                            },
                            {
                                label: 'Total Costs',
                                value: `Rs. ${stats.totalCost.toLocaleString()}`,
                                icon: ArrowDown,
                                color: 'text-red-400',
                                bg: 'bg-red-400/10',
                                change: '-8.3%'
                            },
                            {
                                label: 'Net Profit',
                                value: `Rs. ${stats.profit.toLocaleString()}`,
                                icon: TrendingUp,
                                color: 'text-blue-400',
                                bg: 'bg-blue-400/10',
                                change: `${profitMargin.toFixed(1)}% margin`
                            },
                        ].map((card, i) => (
                            <motion.div
                                key={card.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.1 }}
                                className="glass-card p-6"
                            >
                                <div className="flex items-center gap-3 mb-3">
                                    <div className={`w-10 h-10 rounded-lg ${card.bg} flex items-center justify-center`}>
                                        <card.icon size={18} className={card.color} />
                                    </div>
                                    <span className="text-xs font-bold text-white/30">{card.label}</span>
                                </div>
                                <h3 className="text-2xl font-black text-white mb-1">{card.value}</h3>
                                <p className="text-xs text-white/20">{card.change}</p>
                            </motion.div>
                        ))}
                    </div>

                    {/* Monthly Breakdown */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <BarChart3 size={18} className="text-amber-400" />
                            Monthly Breakdown
                        </h2>
                        <div className="space-y-4">
                            {stats.monthlyData.map((month, i) => (
                                <div key={month.month} className="space-y-2">
                                    <div className="flex items-center justify-between text-sm">
                                        <span className="text-white/40 font-medium">{month.month}</span>
                                        <span className="text-white/60 font-bold">
                                            Rs. {month.revenue.toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                                        <motion.div
                                            initial={{ width: 0 }}
                                            animate={{ width: `${(month.revenue / 70000) * 100}%` }}
                                            transition={{ delay: 0.5 + i * 0.1, duration: 1 }}
                                            className="h-full bg-gradient-to-r from-amber-400 to-orange-500 rounded-full"
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Profit Margin Chart */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="glass-card p-6"
                    >
                        <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                            <PieChart size={18} className="text-amber-400" />
                            Profit Margin Analysis
                        </h2>
                        <div className="flex items-center justify-center h-48">
                            <div className="relative w-40 h-40">
                                <svg viewBox="0 0 100 100" className="transform -rotate-90">
                                    <circle cx="50" cy="50" r="40" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
                                    <motion.circle
                                        cx="50" cy="50" r="40" fill="none" stroke="url(#profitGradient)" strokeWidth="8"
                                        strokeDasharray={`${profitMargin * 2.51} 251`}
                                        strokeLinecap="round"
                                        initial={{ strokeDasharray: "0 251" }}
                                        animate={{ strokeDasharray: `${profitMargin * 2.51} 251` }}
                                        transition={{ duration: 1.5, ease: "easeOut" }}
                                    />
                                    <defs>
                                        <linearGradient id="profitGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                                            <stop offset="0%" stopColor="#fbbf24" />
                                            <stop offset="100%" stopColor="#f97316" />
                                        </linearGradient>
                                    </defs>
                                </svg>
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-2xl font-black text-white">{profitMargin.toFixed(1)}%</span>
                                    <span className="text-[10px] text-white/30">Profit Margin</span>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </div>
    );
};

export default AdminProfitLoss;