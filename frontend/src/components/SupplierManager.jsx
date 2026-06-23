import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Building2, User, Phone, Mail, MapPin, Tag, Loader2 } from 'lucide-react';

const SupplierManager = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    contact_person: '',
    email: '',
    phone: '',
    address: '',
    brand_name: ''
  });

  const userInfo = JSON.parse(localStorage.getItem('userInfo'));

  // Setup Axios Config with JWT Token
  const getConfig = () => ({
    headers: { Authorization: `Bearer ${userInfo?.token}` }
  });

  // Fetch Suppliers on Component Mount
  useEffect(() => {
    fetchSuppliers();
  }, []);

  const fetchSuppliers = async () => {
    try {
      setIsLoading(true);
      const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/suppliers`, getConfig());
      setSuppliers(data);
      setIsLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setIsLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    try {
      setIsLoading(true);
      const { data } = await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/suppliers`, formData, getConfig());
      
      // Add the new supplier to the list
      setSuppliers([data, ...suppliers]);
      
      // Clear form
      setFormData({ name: '', contact_person: '', email: '', phone: '', address: '', brand_name: '' });
      setIsLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setIsLoading(false);
    }
  };

  const deleteHandler = async (id) => {
    if (window.confirm('Are you sure you want to delete this supplier?')) {
      try {
        await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/suppliers/${id}`, getConfig());
        setSuppliers(suppliers.filter((s) => s._id !== id));
      } catch (err) {
        alert(err.response?.data?.message || err.message);
      }
    }
  };

  return (
    <div className="w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight flex items-center gap-3">
            <Building2 size={32} className="text-indigo-400" />
            Supplier Network
          </h1>
          <p className="text-white/30 mt-2 text-sm font-medium">Manage wholesale vendors, brands, and inventory sources.</p>
        </motion.div>

        {error && (
          <div className="glass border-l-4 border-red-500 p-4 rounded-r-xl mb-6">
            <p className="font-bold text-red-400 text-sm">System Alert</p>
            <p className="text-white/40 text-sm">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* ADD SUPPLIER FORM */}
          <motion.div 
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1 glass rounded-3xl p-6 h-fit"
          >
            <h2 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
              <Plus size={18} className="text-[#06ffa5]"/> Add Supplier
            </h2>

            <form onSubmit={submitHandler} className="space-y-4">
              {[
                { icon: Building2, name: 'name', placeholder: 'Company Name', required: true },
                { icon: Tag, name: 'brand_name', placeholder: 'Brand Name (Optional)', required: false },
                { icon: User, name: 'contact_person', placeholder: 'Contact Person', required: true },
                { icon: Mail, name: 'email', placeholder: 'Email Address', required: true, type: 'email' },
                { icon: Phone, name: 'phone', placeholder: 'Phone Number', required: true },
                { icon: MapPin, name: 'address', placeholder: 'Physical Address', required: true },
              ].map(({ icon: Icon, name, placeholder, required, type }) => (
                <div key={name} className="relative">
                  <Icon className="absolute left-3 top-3.5 text-white/15" size={16}/>
                  <input 
                    type={type || 'text'} 
                    name={name} 
                    required={required} 
                    value={formData[name]} 
                    onChange={handleInputChange} 
                    placeholder={placeholder} 
                    className="input-dark pl-10 text-sm" 
                  />
                </div>
              ))}

              <motion.button 
                whileTap={{ scale: 0.95 }}
                type="submit" 
                disabled={isLoading}
                className="w-full btn-accent py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm"
              >
                {isLoading ? <Loader2 className="animate-spin" size={18} /> : <><Plus size={18}/> Authorize Supplier</>}
              </motion.button>
            </form>
          </motion.div>

          {/* SUPPLIER LIST */}
          <div className="lg:col-span-2">
            {isLoading && suppliers.length === 0 ? (
               <div className="flex justify-center items-center h-64">
                 <Loader2 className="animate-spin text-indigo-400" size={36} />
               </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                <AnimatePresence>
                  {suppliers.map((supplier, index) => (
                    <motion.div 
                      key={supplier._id}
                      initial={{ opacity: 0, scale: 0.9, y: 20 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                      transition={{ delay: index * 0.05 }}
                      className="glass rounded-2xl p-5 group hover:border-indigo-500/20 transition-all"
                    >
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h3 className="font-bold text-white">{supplier.name}</h3>
                          {supplier.brand_name && (
                            <span className="text-[10px] font-bold bg-white/5 text-white/30 px-2 py-0.5 rounded mt-1 inline-block">
                              {supplier.brand_name}
                            </span>
                          )}
                        </div>
                        <motion.button 
                          whileTap={{ scale: 0.9 }}
                          onClick={() => deleteHandler(supplier._id)}
                          className="text-white/10 hover:text-red-400 transition-colors p-1"
                        >
                          <Trash2 size={16} />
                        </motion.button>
                      </div>

                      <div className="space-y-2 text-xs text-white/30">
                        <p className="flex items-center gap-2"><User size={12} className="text-indigo-400"/> {supplier.contact_person}</p>
                        <p className="flex items-center gap-2"><Mail size={12} className="text-indigo-400"/> {supplier.email}</p>
                        <p className="flex items-center gap-2"><Phone size={12} className="text-indigo-400"/> {supplier.phone}</p>
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                
                {suppliers.length === 0 && !isLoading && (
                  <div className="col-span-full glass rounded-3xl border-2 border-dashed border-white/5 p-12 text-center">
                    <Building2 size={48} className="mx-auto text-white/10 mb-4" />
                    <h3 className="text-lg font-bold text-white/40">No Suppliers Found</h3>
                    <p className="text-white/20 mt-2 text-sm">Use the form to add your first vendor.</p>
                  </div>
                )}
              </div>
            )}
          </div>
          
        </div>
      </div>
    </div>
  );
};

export default SupplierManager;