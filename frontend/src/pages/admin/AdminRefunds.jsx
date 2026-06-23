import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    RotateCcw, ShieldAlert, Calendar, CreditCard,
    DollarSign, Eye, Settings, FileText, Check, AlertTriangle, Loader2
} from 'lucide-react';

const AdminRefunds = () => {
    const [activeTab, setActiveTab] = useState('requests');
    const [requests, setRequests] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [savingPolicy, setSavingPolicy] = useState(false);
    const [selectedRequest, setSelectedRequest] = useState(null);
    const [updateNote, setUpdateNote] = useState('');
    const [updateStatus, setUpdateStatus] = useState('');
    const [showProofModal, setShowProofModal] = useState(null);

    // Policy Config Form State
    const [policyForm, setPolicyForm] = useState({
        policyText: '',
        returnWindowDays: 7,
        refundMethods: [],
        nonRefundableCategories: [],
        requiresProof: true
    });

    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const config = { headers: { Authorization: `Bearer ${userInfo?.token}` } };

    useEffect(() => {
        fetchRefundData();
        fetchCategories();
    }, []);

    const fetchRefundData = async () => {
        try {
            setLoading(true);
            const policyRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/refund/policy`);
            if (policyRes.data) {
                setPolicyForm({
                    policyText: policyRes.data.policyText || '',
                    returnWindowDays: policyRes.data.returnWindowDays || 7,
                    refundMethods: policyRes.data.refundMethods || [],
                    nonRefundableCategories: (policyRes.data.nonRefundableCategories || []).map(c => c._id || c),
                    requiresProof: policyRes.data.requiresProof !== undefined ? policyRes.data.requiresProof : true
                });
            }

            const requestsRes = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/refund/requests`, config);
            setRequests(requestsRes.data);
        } catch (error) {
            console.error("Error fetching refund data:", error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/categories`);
            setCategories(data);
        } catch (error) {
            console.error("Error fetching categories:", error);
        }
    };

    const handlePolicySubmit = async (e) => {
        e.preventDefault();
        try {
            setSavingPolicy(true);
            await axios.put(`${import.meta.env.VITE_BACKEND_URL}/api/refund/policy`, policyForm, config);
            alert('Refund policy updated successfully!');
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to save policy');
        } finally {
            setSavingPolicy(false);
        }
    };

    const handleMethodCheckbox = (method) => {
        const current = [...policyForm.refundMethods];
        if (current.includes(method)) {
            setPolicyForm({ ...policyForm, refundMethods: current.filter(m => m !== method) });
        } else {
            setPolicyForm({ ...policyForm, refundMethods: [...current, method] });
        }
    };

    const handleCategoryMultiSelect = (categoryId) => {
        const current = [...policyForm.nonRefundableCategories];
        if (current.includes(categoryId)) {
            setPolicyForm({ ...policyForm, nonRefundableCategories: current.filter(id => id !== categoryId) });
        } else {
            setPolicyForm({ ...policyForm, nonRefundableCategories: [...current, categoryId] });
        }
    };

    const handleRequestAction = (request) => {
        setSelectedRequest(request);
        setUpdateStatus(request.status);
        setUpdateNote(request.adminNote || '');
    };

    const handleSaveRequestStatus = async (e) => {
        e.preventDefault();
        try {
            await axios.patch(
                `${import.meta.env.VITE_BACKEND_URL}/api/refund/requests/${selectedRequest._id}`,
                { status: updateStatus, adminNote: updateNote },
                config
            );
            alert('Refund request status updated!');
            setSelectedRequest(null);
            fetchRefundData();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to update request');
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
            case 'Approved': return 'text-green-600 bg-green-100 border-green-200';
            case 'Rejected': return 'text-red-600 bg-red-100 border-red-200';
            case 'Processed': return 'text-blue-600 bg-blue-100 border-blue-200';
            default: return 'text-gray-600 bg-gray-100 border-gray-200';
        }
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
                        <RotateCcw size={28} className="text-[#E91E8C]" />
                        Refund Management
                    </h1>
                    <p className="text-[#7B5C6E] mt-1 text-sm">Configure returns rules and manage customer refunds</p>
                </div>
            </motion.div>

            {/* Tabs */}
            <div className="flex gap-2 border-b border-[#F3C5D0] pb-2">
                <button
                    onClick={() => setActiveTab('requests')}
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                        activeTab === 'requests'
                            ? 'bg-[#E91E8C]/10 text-[#E91E8C] font-black'
                            : 'text-[#7B5C6E] hover:text-[#E91E8C] hover:bg-[#E91E8C]/5'
                    }`}
                >
                    <ShieldAlert size={16} /> Refund Requests ({requests.length})
                </button>
                <button
                    onClick={() => setActiveTab('config')}
                    className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ${
                        activeTab === 'config'
                            ? 'bg-[#E91E8C]/10 text-[#E91E8C] font-black'
                            : 'text-[#7B5C6E] hover:text-[#E91E8C] hover:bg-[#E91E8C]/5'
                    }`}
                >
                    <Settings size={16} /> Policy Config
                </button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-16">
                    <Loader2 size={32} className="animate-spin text-[#E91E8C]" />
                </div>
            ) : (
                <AnimatePresence mode="wait">
                    {activeTab === 'config' ? (
                        <motion.div
                            key="config"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            className="bg-white rounded-2xl border border-[#F3C5D0] p-6 shadow-sm shadow-[#E91E8C]/5"
                        >
                            <h2 className="text-xl font-bold text-[#2D2D2D] mb-6 flex items-center gap-2">
                                <FileText size={18} className="text-[#B07CC6]" />
                                Policy Settings
                            </h2>
                            <form onSubmit={handlePolicySubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Window */}
                                    <div>
                                        <label className="text-[10px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">
                                            Return Window (Days)
                                        </label>
                                        <input
                                            type="number"
                                            required
                                            value={policyForm.returnWindowDays}
                                            onChange={(e) => setPolicyForm({ ...policyForm, returnWindowDays: Number(e.target.value) })}
                                            className="input-dark text-sm"
                                            placeholder="7"
                                            min="1"
                                        />
                                    </div>

                                    {/* Proof Switch */}
                                    <div>
                                        <label className="text-[10px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">
                                            Proof Photo Upload Requirement
                                        </label>
                                        <div className="flex items-center gap-3 mt-3">
                                            <input
                                                type="checkbox"
                                                id="requiresProof"
                                                checked={policyForm.requiresProof}
                                                onChange={(e) => setPolicyForm({ ...policyForm, requiresProof: e.target.checked })}
                                                className="w-5 h-5 rounded border-[#F3C5D0] text-[#E91E8C] focus:ring-[#E91E8C]"
                                            />
                                            <label htmlFor="requiresProof" className="text-sm font-semibold text-[#2D2D2D]">
                                                Customers must upload photos of item issues
                                            </label>
                                        </div>
                                    </div>

                                    {/* Methods checkboxes */}
                                    <div>
                                        <label className="text-[10px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-3 block">
                                            Accepted Refund Methods
                                        </label>
                                        <div className="space-y-2 mt-2">
                                            {['Store Credit', 'Bank Transfer', 'Cash on Delivery Reversal', 'Cash'].map(method => (
                                                <div key={method} className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        id={`method-${method}`}
                                                        checked={policyForm.refundMethods.includes(method)}
                                                        onChange={() => handleMethodCheckbox(method)}
                                                        className="w-4 h-4 rounded border-[#F3C5D0] text-[#E91E8C]"
                                                    />
                                                    <label htmlFor={`method-${method}`} className="text-sm text-[#2D2D2D]">
                                                        {method}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Excluded categories */}
                                    <div>
                                        <label className="text-[10px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-3 block">
                                            Non-Refundable Categories
                                        </label>
                                        <div className="space-y-2 max-h-48 overflow-y-auto border border-[#F3C5D0] p-3 rounded-xl mt-2">
                                            {categories.map(cat => (
                                                <div key={cat._id} className="flex items-center gap-3">
                                                    <input
                                                        type="checkbox"
                                                        id={`cat-ex-${cat._id}`}
                                                        checked={policyForm.nonRefundableCategories.includes(cat._id)}
                                                        onChange={() => handleCategoryMultiSelect(cat._id)}
                                                        className="w-4 h-4 rounded border-[#F3C5D0] text-[#E91E8C]"
                                                    />
                                                    <label htmlFor={`cat-ex-${cat._id}`} className="text-sm text-[#2D2D2D]">
                                                        {cat.name}
                                                    </label>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Text Policy */}
                                <div>
                                    <label className="text-[10px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">
                                        Refund Policy Text (Markdown Supported)
                                    </label>
                                    <textarea
                                        required
                                        rows="6"
                                        value={policyForm.policyText}
                                        onChange={(e) => setPolicyForm({ ...policyForm, policyText: e.target.value })}
                                        className="input-dark text-sm font-sans"
                                        placeholder="Enter the full refund terms to be displayed publicly..."
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={savingPolicy}
                                    className="btn-primary px-8 py-3 text-sm flex items-center gap-2"
                                >
                                    {savingPolicy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                                    Save Configurations
                                </button>
                            </form>
                        </motion.div>
                    ) : (
                        <motion.div
                            key="requests"
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            className="bg-white rounded-2xl border border-[#F3C5D0] shadow-sm overflow-hidden"
                        >
                            {/* Requests Table */}
                            <div className="overflow-x-auto">
                                <table className="w-full text-left border-collapse">
                                    <thead>
                                        <tr className="bg-[#FDF0F4] border-b border-[#F3C5D0]">
                                            <th className="p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Order ID</th>
                                            <th className="p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Customer</th>
                                            <th className="p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Reason</th>
                                            <th className="p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Method</th>
                                            <th className="p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Proof</th>
                                            <th className="p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider">Status</th>
                                            <th className="p-4 text-xs font-bold text-[#7B5C6E] uppercase tracking-wider text-right">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-[#F3C5D0] text-[#2D2D2D] text-sm">
                                        {requests.map(req => (
                                            <tr key={req._id} className="hover:bg-[#FFF5F7]/40 transition-colors">
                                                <td className="p-4 font-mono font-bold text-xs">
                                                    #{req.order?._id?.substring(0, 12) || req.order || 'N/A'}
                                                </td>
                                                <td className="p-4">
                                                    <p className="font-bold">{req.customer?.name || 'Customer'}</p>
                                                    <p className="text-xs text-[#7B5C6E]">{req.customer?.email}</p>
                                                </td>
                                                <td className="p-4 max-w-xs truncate" title={req.reason}>
                                                    {req.reason}
                                                </td>
                                                <td className="p-4 font-semibold text-xs text-[#B07CC6]">
                                                    {req.requestedMethod}
                                                </td>
                                                <td className="p-4">
                                                    {req.proofImages && req.proofImages.length > 0 ? (
                                                        <button
                                                            onClick={() => setShowProofModal(req.proofImages)}
                                                            className="flex items-center gap-1 text-xs text-[#E91E8C] font-bold hover:underline"
                                                        >
                                                            <Eye size={12} /> View ({req.proofImages.length})
                                                        </button>
                                                    ) : (
                                                        <span className="text-xs text-[#7B5C6E]/40 italic">No proof</span>
                                                    )}
                                                </td>
                                                <td className="p-4">
                                                    <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(req.status)}`}>
                                                        {req.status}
                                                    </span>
                                                </td>
                                                <td className="p-4 text-right">
                                                    <button
                                                        onClick={() => handleRequestAction(req)}
                                                        className="px-3.5 py-1.5 bg-[#E91E8C]/10 text-[#E91E8C] hover:bg-[#E91E8C] hover:text-white rounded-lg text-xs font-bold transition-all border border-[#E91E8C]/20"
                                                    >
                                                        Respond
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {requests.length === 0 && (
                                            <tr>
                                                <td colSpan="7" className="p-12 text-center text-[#7B5C6E] italic bg-[#FFF5F7]/10">
                                                    No refund requests submitted yet.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            )}

            {/* Respond Action Modal */}
            <AnimatePresence>
                {selectedRequest && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl border border-[#F3C5D0] p-6 max-w-md w-full shadow-2xl"
                        >
                            <div className="flex items-center justify-between mb-4 border-b border-[#F3C5D0] pb-3">
                                <h3 className="text-lg font-bold text-[#2D2D2D] flex items-center gap-2">
                                    <RotateCcw size={18} className="text-[#E91E8C]" />
                                    Process Refund Request
                                </h3>
                                <button
                                    onClick={() => setSelectedRequest(null)}
                                    className="text-[#7B5C6E] hover:text-red-500 font-bold"
                                >
                                    ✕
                                </button>
                            </div>

                            <div className="space-y-4 text-sm text-[#2D2D2D] mb-6">
                                <div className="bg-[#FDF0F4] p-3.5 rounded-xl border border-[#F3C5D0] space-y-1">
                                    <p><strong>Customer:</strong> {selectedRequest.customer?.name}</p>
                                    <p><strong>Order Amount:</strong> Rs. {selectedRequest.order?.totalPrice?.toLocaleString()}</p>
                                    <p><strong>Reason:</strong> {selectedRequest.reason}</p>
                                    <p><strong>Preferred Method:</strong> {selectedRequest.requestedMethod}</p>
                                </div>

                                <div>
                                    <label className="text-[10px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">
                                        Update Request Status
                                    </label>
                                    <select
                                        value={updateStatus}
                                        onChange={(e) => setUpdateStatus(e.target.value)}
                                        className="input-dark text-sm"
                                    >
                                        <option value="Pending">Pending</option>
                                        <option value="Approved">Approved</option>
                                        <option value="Rejected">Rejected</option>
                                        <option value="Processed">Processed</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="text-[10px] font-bold text-[#7B5C6E] uppercase tracking-wider mb-2 block">
                                        Admin Response / Action Note
                                    </label>
                                    <textarea
                                        rows="3"
                                        value={updateNote}
                                        onChange={(e) => setUpdateNote(e.target.value)}
                                        className="input-dark text-sm"
                                        placeholder="Add context for approval/rejection..."
                                    />
                                </div>
                            </div>

                            <div className="flex gap-3">
                                <button
                                    onClick={handleSaveRequestStatus}
                                    className="btn-primary px-6 py-2.5 text-sm font-bold flex-1"
                                >
                                    Confirm Action
                                </button>
                                <button
                                    onClick={() => setSelectedRequest(null)}
                                    className="btn-ghost px-6 py-2.5 text-sm flex-1"
                                >
                                    Cancel
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Proof Images Modal */}
            <AnimatePresence>
                {showProofModal && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
                        onClick={() => setShowProofModal(null)}
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="bg-white rounded-2xl border border-[#F3C5D0] p-5 max-w-lg w-full"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex justify-between items-center mb-3">
                                <h4 className="font-bold text-[#2D2D2D]">Customer Proof Images</h4>
                                <button onClick={() => setShowProofModal(null)} className="text-[#7B5C6E] hover:text-red-500 font-bold">
                                    ✕
                                </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3 max-h-96 overflow-y-auto">
                                {showProofModal.map((img, i) => (
                                    <div key={i} className="aspect-square border border-[#F3C5D0] rounded-xl overflow-hidden bg-gray-100 flex items-center justify-center">
                                        <img src={img} alt={`Proof ${i + 1}`} className="w-full h-full object-cover" />
                                    </div>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminRefunds;
