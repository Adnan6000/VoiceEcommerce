import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
    TrendingUp, DollarSign, ArrowDown, ArrowUp,
    Loader2, Calendar, FileText, Download, AlertCircle, RefreshCw
} from 'lucide-react';

const AdminProfitLoss = () => {
    const [stats, setStats] = useState({
        grossRevenue: 0,
        totalRefunds: 0,
        netRevenue: 0,
        pendingRevenue: 0,
        lostSales: 0,
        refundsList: []
    });
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    
    // CSV Date Range Filter
    const [dateRange, setDateRange] = useState({
        from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // 30 days ago
        to: new Date().toISOString().slice(0, 10)
    });

    const getHeaders = () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        return {
            headers: {
                Authorization: `Bearer ${userInfo?.token}`
            }
        };
    };

    const fetchFinancialData = async (showRefreshIndicator = false) => {
        try {
            if (showRefreshIndicator) setRefreshing(true);
            else setLoading(true);

            const { data } = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/profit-loss`,
                getHeaders()
            );

            setStats(data);
        } catch (error) {
            console.error("Error fetching financial data:", error);
            alert(error.response?.data?.message || "Failed to load financial records");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        fetchFinancialData();
    }, []);

    const handleDownloadReport = async (e) => {
        e.preventDefault();
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = {
                headers: { Authorization: `Bearer ${userInfo?.token}` },
                responseType: 'blob'
            };

            const response = await axios.get(
                `${import.meta.env.VITE_BACKEND_URL}/api/orders/financial-report?from=${dateRange.from}&to=${dateRange.to}`,
                config
            );

            const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `vocomart_financial_report_${dateRange.from}_to_${dateRange.to}.csv`);
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error("Error exporting financial report:", error);
            alert("Failed to export financial report. Make sure you selected valid date ranges.");
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6"
            >
                <div>
                    <h1 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
                        <TrendingUp size={28} className="text-[#0F5132]" />
                        Profit & Loss Ledger
                    </h1>
                    <p className="text-[#475569] mt-1 font-medium">Configure P&L allocations, refunds, and CSV audits</p>
                </div>
                <button
                    onClick={() => fetchFinancialData(true)}
                    disabled={refreshing}
                    className="btn-secondary px-4 py-2.5 flex items-center gap-2 text-xs border border-[#E2E8F0] font-bold cursor-pointer"
                >
                    <RefreshCw size={14} className={refreshing ? "animate-spin text-[#0F5132]" : "text-[#475569]"} />
                    Refresh
                </button>
            </motion.div>

            {loading ? (
                <div className="flex justify-center h-64 items-center">
                    <Loader2 size={32} className="animate-spin text-[#0F5132]" />
                </div>
            ) : (
                <div className="space-y-6">
                    {/* Date-Range CSV Export Bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-white border border-[#E2E8F0] rounded-[14px] p-5 shadow-[0_4px_16px_rgba(233,30,99,0.08)]"
                    >
                        <form onSubmit={handleDownloadReport} className="flex flex-col md:flex-row items-end gap-4">
                            <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-4">
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Start Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={dateRange.from}
                                        onChange={(e) => setDateRange({ ...dateRange, from: e.target.value })}
                                        className="input-dark text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">End Date</label>
                                    <input
                                        type="date"
                                        required
                                        value={dateRange.to}
                                        onChange={(e) => setDateRange({ ...dateRange, to: e.target.value })}
                                        className="input-dark text-sm"
                                    />
                                </div>
                            </div>
                            <button
                                type="submit"
                                className="btn-primary w-full md:w-auto px-6 py-3 text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <Download size={16} /> Export Financial CSV
                            </button>
                        </form>
                    </motion.div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[
                            {
                                label: 'Gross Revenue (Delivered)',
                                value: `Rs. ${(stats.grossRevenue || 0).toLocaleString()}`,
                                icon: DollarSign,
                                change: 'Delivered orders count'
                            },
                            {
                                label: 'Refunds Deducted',
                                value: `Rs. ${(stats.totalRefunds || 0).toLocaleString()}`,
                                icon: ArrowDown,
                                change: 'Processed refund counts'
                            },
                            {
                                label: 'Net Profit',
                                value: `Rs. ${(stats.netRevenue || 0).toLocaleString()}`,
                                icon: TrendingUp,
                                change: 'Delivered minus refunds'
                            },
                            {
                                label: 'Pending Revenue',
                                value: `Rs. ${(stats.pendingRevenue || 0).toLocaleString()}`,
                                icon: FileText,
                                change: 'Processing or Shipped status'
                            },
                            {
                                label: 'Lost Sales (Cancelled)',
                                value: `Rs. ${(stats.lostSales || 0).toLocaleString()}`,
                                icon: AlertCircle,
                                change: 'Cancelled status total'
                            }
                        ].map((card, i) => (
                            <motion.div
                                key={card.label}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: i * 0.05 }}
                                className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] flex flex-col justify-between hover:scale-[1.02] transition-transform"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="w-12 h-12 rounded-[12px] bg-[#0F5132] flex items-center justify-center badge text-white">
                                        <card.icon size={22} className="text-white" />
                                    </div>
                                    <span className="text-[11px] font-semibold text-[#475569] badge bg-[#F8FAFC] border border-[#E2E8F0] px-2 py-1 rounded-[20px]">
                                        {card.change}
                                    </span>
                                </div>
                                <div className="mt-4">
                                    <h3 className="text-[28px] font-bold text-[#2D2D2D] leading-none mb-1">{card.value}</h3>
                                    <p className="text-[14px] font-medium text-[#475569]">{card.label}</p>
                                </div>
                            </motion.div>
                        ))}
                    </div>

                    {/* Refunds Ledgers list */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 }}
                        className="bg-white border border-[#E2E8F0] rounded-[14px] overflow-hidden shadow-[0_4px_16px_rgba(233,30,99,0.08)]"
                    >
                        <div className="px-6 py-5 border-b border-[#E2E8F0] bg-[#F8FAFC]">
                            <h2 className="text-lg font-bold text-[#2D2D2D] flex items-center gap-2">
                                <ArrowDown size={18} className="text-[#0F5132]" />
                                Deducted Refunds Ledger
                            </h2>
                            <p className="text-xs text-[#475569] mt-0.5 font-medium">Detailed log of processed return claims affecting net profit</p>
                        </div>
                        
                        <div className="overflow-x-auto">
                            {stats.refundsList?.length === 0 ? (
                                <div className="text-center py-12 text-[#475569] font-medium">
                                    No processed refunds found in logs.
                                </div>
                            ) : (
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC]/50 text-xs font-bold text-[#475569] uppercase tracking-wider">
                                            <th className="p-4 pl-6">Order ID</th>
                                            <th className="p-4">Customer</th>
                                            <th className="p-4">Refund Reason</th>
                                            <th className="p-4">Processed Date</th>
                                            <th className="p-4 pr-6 text-right">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#E2E8F0]/30 text-sm text-[#2D2D2D]">
                                        {stats.refundsList?.map((refund, idx) => (
                                            <tr key={idx} className="hover:bg-[#F8FAFC]/30 transition-colors">
                                                <td className="p-4 pl-6 font-mono text-xs font-semibold text-[#0F5132]">
                                                    #{refund.orderId?.substring(0, 12)}
                                                </td>
                                                <td className="p-4 font-semibold">{refund.customerName}</td>
                                                <td className="p-4 text-xs text-[#475569] max-w-[200px] truncate" title={refund.reason}>
                                                    {refund.reason}
                                                </td>
                                                <td className="p-4 text-xs font-medium text-[#475569]">
                                                    {new Date(refund.date).toLocaleDateString()}
                                                </td>
                                                <td className="p-4 pr-6 text-right font-bold text-red-500">
                                                    -Rs. {refund.amount?.toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
};

export default AdminProfitLoss;