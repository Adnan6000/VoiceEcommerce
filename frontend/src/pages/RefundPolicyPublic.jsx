import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { RotateCcw, Calendar, CheckCircle, HelpCircle, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const RefundPolicyPublic = () => {
    const [policy, setPolicy] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchPolicy = async () => {
            try {
                const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/refund/policy`);
                setPolicy(data);
            } catch (err) {
                console.error("Error fetching policy:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchPolicy();
    }, []);

    return (
        <div className="w-full max-w-4xl mx-auto px-4 py-8">
            <SEO title="Refund Policy" description="VocoMart return policy, refund windows, categories excluded, and refund methods." />

            <div className="mb-6">
                <Link
                    to="/"
                    className="flex items-center gap-2 text-sm font-medium text-[#7B5C6E] hover:text-[#E91E8C] transition-colors mb-2 group"
                >
                    <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
                    Back to Shop
                </Link>
                <h1 className="text-4xl font-black text-[#2D2D2D] flex items-center gap-3">
                    <RotateCcw className="text-[#E91E8C]" size={32} />
                    Refund & Return Policy
                </h1>
                <p className="text-sm text-[#7B5C6E] mt-1">Please review our return guidelines, windows, and processing methods below.</p>
            </div>

            {loading ? (
                <div className="glass-card p-12 text-center text-[#7B5C6E]">Loading policy...</div>
            ) : policy ? (
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="space-y-8"
                >
                    {/* Quick Stats Banner */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="bg-white border border-[#F3C5D0] p-5 rounded-2xl shadow-sm flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#E91E8C]/10 border border-[#E91E8C]/20 flex items-center justify-center text-[#E91E8C] shrink-0">
                                <Calendar size={22} />
                            </div>
                            <div>
                                <h4 className="text-xs text-[#7B5C6E] uppercase font-bold tracking-wider">Return Window</h4>
                                <p className="text-lg font-black text-[#2D2D2D]">{policy.returnWindowDays} Days after delivery</p>
                            </div>
                        </div>

                        <div className="bg-white border border-[#F3C5D0] p-5 rounded-2xl shadow-sm flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-[#B07CC6]/10 border border-[#B07CC6]/20 flex items-center justify-center text-[#B07CC6] shrink-0">
                                <CheckCircle size={22} />
                            </div>
                            <div>
                                <h4 className="text-xs text-[#7B5C6E] uppercase font-bold tracking-wider">Refund Methods</h4>
                                <p className="text-xs font-semibold text-[#2D2D2D] leading-tight mt-0.5">
                                    {policy.refundMethods?.join(', ') || 'Store Credit'}
                                </p>
                            </div>
                        </div>

                        <div className="bg-white border border-[#F3C5D0] p-5 rounded-2xl shadow-sm flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-purple-100 border border-purple-200 flex items-center justify-center text-purple-600 shrink-0">
                                <HelpCircle size={22} />
                            </div>
                            <div>
                                <h4 className="text-xs text-[#7B5C6E] uppercase font-bold tracking-wider">Requires Proof</h4>
                                <p className="text-lg font-black text-[#2D2D2D]">{policy.requiresProof ? 'Yes (Photo Proof)' : 'No'}</p>
                            </div>
                        </div>
                    </div>

                    {/* Exclusions */}
                    {policy.nonRefundableCategories && policy.nonRefundableCategories.length > 0 && (
                        <div className="bg-[#FFF5F7] border border-[#F3C5D0] p-5 rounded-2xl">
                            <h3 className="font-bold text-[#E91E8C] text-sm uppercase tracking-wider mb-2">Non-Refundable Categories</h3>
                            <p className="text-xs text-[#7B5C6E] mb-3">The following categories are excluded from returns and refunds for hygiene/nature of product reasons:</p>
                            <div className="flex flex-wrap gap-2">
                                {policy.nonRefundableCategories.map(cat => (
                                    <span key={cat._id || cat} className="px-3 py-1 bg-white border border-[#F3C5D0] rounded-full text-xs font-bold text-[#2D2D2D]">
                                        {cat.name || 'Category'}
                                    </span>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Policy Markdown/Text */}
                    <div className="bg-white border border-[#F3C5D0] p-6 md:p-8 rounded-2xl shadow-sm space-y-4">
                        <h3 className="text-lg font-bold text-[#2D2D2D] border-b border-[#F3C5D0] pb-3">Policy Terms</h3>
                        <p className="text-sm text-[#7B5C6E] leading-relaxed whitespace-pre-wrap font-sans">
                            {policy.policyText}
                        </p>
                    </div>
                </motion.div>
            ) : (
                <div className="text-center py-16 text-[#7B5C6E]">No active policy found.</div>
            )}
        </div>
    );
};

export default RefundPolicyPublic;
