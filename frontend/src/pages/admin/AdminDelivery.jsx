import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Truck, MapPin, Edit } from 'lucide-react';
import { motion } from 'framer-motion';

const AdminDelivery = () => {
    const [rates, setRates] = useState([]);
    const [loading, setLoading] = useState(true);
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));

    useEffect(() => {
        const fetchRates = async () => {
            try {
                const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/delivery`);
                setRates(data);
                setLoading(false);
            } catch (error) {
                console.error(error);
                setLoading(false);
            }
        };
        fetchRates();
    }, []);

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h2 className="text-2xl font-black text-white mb-6 flex items-center gap-2">
                <Truck className="text-amber-400" /> Delivery Configurations
            </h2>

            <div className="glass rounded-2xl p-8 mb-6 border border-amber-500/10 shadow-[0_0_30px_rgba(245,158,11,0.05)]">
                <h3 className="text-xl font-bold text-white mb-2">Automated Dispatch System</h3>
                <p className="text-white/40 text-sm mb-6">
                    Our system uses automated logic to auto-calculate the best shipping rates based on zone and weight. 
                    Configure the base rates below to adjust margins.
                </p>
                <button className="bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/30 px-5 py-2.5 rounded-xl font-bold text-sm transition-colors flex items-center gap-2">
                    <MapPin size={16} /> Add New Shipping Zone
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {loading ? (
                    <div className="text-white/40 p-8 col-span-full text-center">Loading delivery rates...</div>
                ) : rates.length > 0 ? rates.map(rate => (
                    <div key={rate._id} className="glass rounded-2xl p-6 relative">
                        <div className="flex justify-between items-start mb-4">
                            <h4 className="text-lg font-bold text-white capitalize">{rate.region}</h4>
                            <button className="text-white/30 hover:text-amber-400 transition-colors">
                                <Edit size={16} />
                            </button>
                        </div>
                        <p className="text-3xl font-black text-amber-400 mb-1">Rs. {rate.rate}</p>
                        <p className="text-white/30 text-xs">Standard flat rate applied per order.</p>
                    </div>
                )) : (
                    <div className="text-white/40 p-8 col-span-full text-center glass rounded-2xl">No delivery rates configured. Defaulting to Rs. 200 standard.</div>
                )}
            </div>
        </motion.div>
    );
};

export default AdminDelivery;