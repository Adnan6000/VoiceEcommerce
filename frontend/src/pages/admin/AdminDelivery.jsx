import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, MapPin, Edit, Plus, Trash2, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const AdminDelivery = () => {
    const [zones, setZones] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingZone, setEditingZone] = useState(null);
    const [formData, setFormData] = useState({
        zoneName: '',
        cities: '',
        baseRate: '',
        perKgRate: '',
        estimatedDays: '3'
    });

    const getHeaders = () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        return {
            headers: {
                Authorization: `Bearer ${userInfo?.token}`
            }
        };
    };

    const fetchZones = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/delivery/zones`);
            setZones(data);
        } catch (error) {
            console.error('Error fetching delivery zones:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchZones();
    }, []);

    const handleOpenCreate = () => {
        setEditingZone(null);
        setFormData({
            zoneName: '',
            cities: '',
            baseRate: '',
            perKgRate: '',
            estimatedDays: '3'
        });
        setShowModal(true);
    };

    const handleOpenEdit = (zone) => {
        setEditingZone(zone);
        setFormData({
            zoneName: zone.zoneName,
            cities: zone.cities.join(', '),
            baseRate: zone.baseRate,
            perKgRate: zone.perKgRate,
            estimatedDays: zone.estimatedDays
        });
        setShowModal(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const body = {
                zoneName: formData.zoneName,
                cities: formData.cities,
                baseRate: Number(formData.baseRate) || 0,
                perKgRate: Number(formData.perKgRate) || 0,
                estimatedDays: Number(formData.estimatedDays) || 3
            };

            if (editingZone) {
                await axios.put(
                    `${import.meta.env.VITE_BACKEND_URL}/api/delivery/zones/${editingZone._id}`,
                    body,
                    getHeaders()
                );
            } else {
                await axios.post(
                    `${import.meta.env.VITE_BACKEND_URL}/api/delivery/zones`,
                    body,
                    getHeaders()
                );
            }

            fetchZones();
            setShowModal(false);
        } catch (error) {
            console.error('Error saving zone:', error);
            alert(error.response?.data?.message || 'Error saving delivery zone');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this delivery zone?')) {
            try {
                await axios.delete(
                    `${import.meta.env.VITE_BACKEND_URL}/api/delivery/zones/${id}`,
                    getHeaders()
                );
                fetchZones();
            } catch (error) {
                console.error('Error deleting zone:', error);
                alert(error.response?.data?.message || 'Error deleting zone');
            }
        }
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
                <div>
                    <h2 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
                        <Truck size={28} className="text-[#0F5132]" /> Delivery Configurations
                    </h2>
                    <p className="text-[#475569] mt-1 font-medium">Configure shipping rates by city zones</p>
                </div>
                <button
                    onClick={handleOpenCreate}
                    className="btn-primary px-6 py-3 text-sm font-bold flex items-center gap-2 cursor-pointer"
                >
                    <Plus size={18} /> Add New Shipping Zone
                </button>
            </div>

            {/* Info Card */}
            <div className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                <h3 className="text-xl font-bold text-[#2D2D2D] mb-2">Automated Dispatch System</h3>
                <p className="text-[#475569] text-sm leading-relaxed">
                    Our system uses automated dispatch logic to calculate shipping costs for orders based on the customer's city. 
                    If a customer's city matches a zone, the rate is calculated as: <strong>Base Rate + (Weight KG * Per-KG Rate)</strong>. 
                    If no zone is found, a default shipping fee (e.g. Rs. 200) is applied.
                </p>
            </div>

            {/* Zones List */}
            {loading ? (
                <div className="flex justify-center items-center py-12">
                    <div className="w-8 h-8 border-4 border-[#0F5132] border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : zones.length === 0 ? (
                <div className="bg-white border border-[#E2E8F0] rounded-[14px] p-12 text-center shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                    <MapPin size={48} className="mx-auto text-[#475569]/40 mb-4" />
                    <p className="text-[#475569] font-medium">No shipping zones configured yet. Click "Add New Shipping Zone" to create one.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {zones.map(zone => (
                        <div key={zone._id} className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] relative hover:scale-[1.02] transition-transform flex flex-col justify-between">
                            <div>
                                <div className="flex justify-between items-start mb-3 border-b border-[#E2E8F0]/40 pb-2">
                                    <h4 className="text-lg font-bold text-[#2D2D2D] capitalize">{zone.zoneName}</h4>
                                    <div className="flex items-center gap-2">
                                        <button 
                                            onClick={() => handleOpenEdit(zone)}
                                            className="text-[#475569]/60 hover:text-[#0F5132] transition-colors p-1 cursor-pointer"
                                        >
                                            <Edit size={16} />
                                        </button>
                                        <button 
                                            onClick={() => handleDelete(zone._id)}
                                            className="text-red-500/60 hover:text-red-600 transition-colors p-1 cursor-pointer"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                                
                                <div className="space-y-2 mb-4">
                                    <p className="text-sm font-semibold text-[#475569]">Covered Cities:</p>
                                    <div className="flex flex-wrap gap-1.5 max-h-[80px] overflow-y-auto">
                                        {zone.cities.map((city, idx) => (
                                            <span key={idx} className="text-xs bg-[#F8FAFC] border border-[#E2E8F0]/60 text-[#0F5132] font-semibold px-2 py-0.5 rounded-[12px] capitalize">
                                                {city}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="border-t border-[#E2E8F0]/40 pt-3 mt-auto space-y-1">
                                <div className="flex justify-between text-sm">
                                    <span className="text-[#475569] font-medium">Base Rate:</span>
                                    <span className="font-bold text-[#2D2D2D]">Rs. {zone.baseRate}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-[#475569] font-medium">Per-KG Rate:</span>
                                    <span className="font-bold text-[#2D2D2D]">Rs. {zone.perKgRate}</span>
                                </div>
                                <div className="flex justify-between text-sm pt-1 border-t border-[#E2E8F0]/20">
                                    <span className="text-[#475569] font-medium">Est. Delivery:</span>
                                    <span className="font-semibold text-[#0F5132]">{zone.estimatedDays} Days</span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Modal Dialog */}
            <AnimatePresence>
                {showModal && (
                    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-lg w-full overflow-hidden shadow-2xl"
                        >
                            {/* Modal Header */}
                            <div className="px-6 py-4 border-b border-[#E2E8F0] flex justify-between items-center bg-[#F8FAFC]">
                                <h3 className="text-lg font-bold text-[#2D2D2D] flex items-center gap-2">
                                    <Truck size={20} className="text-[#0F5132]" />
                                    {editingZone ? 'Edit Shipping Zone' : 'Create Shipping Zone'}
                                </h3>
                                <button onClick={() => setShowModal(false)} className="text-[#475569] hover:text-[#2D2D2D] cursor-pointer">
                                    <X size={20} />
                                </button>
                            </div>

                            {/* Modal Form */}
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Zone Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.zoneName}
                                        onChange={(e) => setFormData({ ...formData, zoneName: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="e.g. Punjab Central, Sindh South"
                                    />
                                </div>
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Covered Cities (Comma Separated)</label>
                                    <textarea
                                        required
                                        value={formData.cities}
                                        onChange={(e) => setFormData({ ...formData, cities: e.target.value })}
                                        className="input-dark text-sm min-h-[80px]"
                                        placeholder="e.g. Lahore, Kasur, Sheikhupura"
                                    />
                                    <span className="text-[10px] text-[#475569] mt-1 block">Cities are matched case-insensitively during checkout.</span>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Base Shipping Rate (Rs.)</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.baseRate}
                                            onChange={(e) => setFormData({ ...formData, baseRate: e.target.value })}
                                            className="input-dark text-sm"
                                            placeholder="e.g. 150"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Per-KG Rate (Rs.)</label>
                                        <input
                                            type="number"
                                            required
                                            value={formData.perKgRate}
                                            onChange={(e) => setFormData({ ...formData, perKgRate: e.target.value })}
                                            className="input-dark text-sm"
                                            placeholder="e.g. 50"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Estimated Delivery (Days)</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.estimatedDays}
                                        onChange={(e) => setFormData({ ...formData, estimatedDays: e.target.value })}
                                        className="input-dark text-sm"
                                        placeholder="e.g. 3"
                                    />
                                </div>

                                <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0] mt-6">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="btn-ghost px-5 py-2.5 text-sm cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary px-6 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer"
                                    >
                                        {editingZone ? 'Save Changes' : 'Create Zone'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default AdminDelivery;