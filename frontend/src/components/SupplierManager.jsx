import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Building2, User, Phone, Mail, MapPin, Tag, Loader2, X } from 'lucide-react';

const SupplierManager = () => {
  const [suppliers, setSuppliers] = useState([]);
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedSupplier, setSelectedSupplier] = useState(null);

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

  // Fetch Suppliers & Products on Component Mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [suppliersRes, productsRes] = await Promise.all([
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/suppliers`, getConfig()),
        axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/products`, getConfig())
      ]);
      setSuppliers(suppliersRes.data);
      setProducts(productsRes.data);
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
      
      // Refresh all data
      fetchData();
      
      // Clear form
      setFormData({ name: '', contact_person: '', email: '', phone: '', address: '', brand_name: '' });
    } catch (err) {
      setError(err.response?.data?.message || err.message);
      setIsLoading(false);
    }
  };

  const deleteHandler = async (id, e) => {
    e.stopPropagation(); // Avoid triggering card click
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
          className="mb-8 border-b border-[#F3C5D0] pb-6 flex flex-col md:flex-row md:items-center justify-between"
        >
          <div>
            <h1 className="text-3xl md:text-4xl font-black text-[#2D2D2D] tracking-tight flex items-center gap-3">
              <Building2 size={32} className="text-[#E91E8C]" />
              Supplier Network
            </h1>
            <p className="text-[#7B5C6E] mt-1 text-sm font-medium">Manage wholesale vendors, brand partners, and stock sources.</p>
          </div>
        </motion.div>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-xl mb-6 shadow-sm">
            <p className="font-bold text-red-700 text-sm">System Alert</p>
            <p className="text-red-700 text-xs">{error}</p>
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* ADD SUPPLIER FORM */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            className="lg:col-span-1 bg-white border border-[#F3C5D0] rounded-[20px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] h-fit"
          >
            <h2 className="text-lg font-bold text-[#2D2D2D] mb-6 flex items-center gap-2">
              <Plus size={18} className="text-[#E91E8C]"/> Add New Supplier
            </h2>

            <form onSubmit={submitHandler} className="space-y-4">
              {[
                { icon: Building2, name: 'name', placeholder: 'Company Name', required: true },
                { icon: Tag, name: 'brand_name', placeholder: 'Brand Name (e.g. Khaadi)', required: true },
                { icon: User, name: 'contact_person', placeholder: 'Contact Person Name', required: true },
                { icon: Mail, name: 'email', placeholder: 'Email Address', required: true, type: 'email' },
                { icon: Phone, name: 'phone', placeholder: 'Phone Number', required: true },
                { icon: MapPin, name: 'address', placeholder: 'Physical Address', required: true },
              ].map(({ icon: Icon, name, placeholder, required, type }) => (
                <div key={name} className="relative">
                  <Icon className="absolute left-3 top-3.5 text-[#7B5C6E]/40" size={16}/>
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
                className="w-full btn-primary py-3.5 rounded-xl flex items-center justify-center gap-2 text-sm cursor-pointer font-bold animate-shimmer"
              >
                {isLoading ? <Loader2 className="animate-spin text-white" size={18} /> : <><Plus size={18}/> Authorize Supplier</>}
              </motion.button>
            </form>
          </motion.div>

          {/* SUPPLIER LIST */}
          <div className="lg:col-span-2">
            {isLoading && suppliers.length === 0 ? (
               <div className="flex justify-center items-center h-64">
                 <Loader2 className="animate-spin text-[#E91E8C]" size={36} />
               </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-4">
                <AnimatePresence>
                  {suppliers.map((supplier, index) => {
                    const supplierProducts = products.filter(
                      (p) => p.supplier?._id === supplier._id || p.supplier === supplier._id
                    );

                    return (
                      <motion.div 
                        key={supplier._id}
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, transition: { duration: 0.2 } }}
                        transition={{ delay: index * 0.05 }}
                        onClick={() => setSelectedSupplier(supplier)}
                        className="bg-white border border-[#F3C5D0] rounded-[14px] p-5 hover:scale-[1.02] transition-transform shadow-[0_4px_16px_rgba(233,30,99,0.08)] flex flex-col justify-between cursor-pointer"
                      >
                        <div>
                          <div className="flex justify-between items-start mb-3 border-b border-[#F3C5D0]/30 pb-2">
                            <div>
                              <h3 className="font-extrabold text-[#2D2D2D] text-lg leading-tight">{supplier.name}</h3>
                              {supplier.brand_name && (
                                <span className="text-xs font-bold text-[#E91E8C] mt-1 inline-block">
                                  {supplier.brand_name}
                                </span>
                              )}
                            </div>
                            <motion.button 
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => deleteHandler(supplier._id, e)}
                              className="text-[#7B5C6E]/60 hover:text-red-500 transition-colors p-1 cursor-pointer"
                            >
                              <Trash2 size={16} />
                            </motion.button>
                          </div>

                          <div className="space-y-1.5 text-xs text-[#7B5C6E] font-medium mb-4">
                            <p className="flex items-center gap-2"><User size={12} className="text-[#E91E8C]"/> {supplier.contact_person}</p>
                            <p className="flex items-center gap-2"><Mail size={12} className="text-[#E91E8C]"/> {supplier.email}</p>
                            <p className="flex items-center gap-2"><Phone size={12} className="text-[#E91E8C]"/> {supplier.phone}</p>
                            <p className="flex items-center gap-2"><MapPin size={12} className="text-[#E91E8C]"/> {supplier.address}</p>
                          </div>
                        </div>

                        {/* Products pills list */}
                        <div className="border-t border-[#F3C5D0]/30 pt-3 mt-auto">
                          <p className="text-[10px] uppercase font-bold tracking-wider text-[#7B5C6E] mb-2">Linked Products ({supplierProducts.length})</p>
                          <div className="flex flex-wrap gap-1">
                            {supplierProducts.slice(0, 3).map(p => (
                              <span key={p._id} className="text-[10px] bg-[#FFF5F7] text-[#E91E8C] font-bold px-2 py-0.5 rounded-[12px] border border-[#F3C5D0]/60">
                                {p.name}
                              </span>
                            ))}
                            {supplierProducts.length > 3 && (
                              <span className="text-[10px] bg-[#FFF5F7] text-[#7B5C6E] font-bold px-2 py-0.5 rounded-[12px] border border-[#F3C5D0]/60">
                                +{supplierProducts.length - 3} more
                              </span>
                            )}
                            {supplierProducts.length === 0 && (
                              <span className="text-[10px] text-[#7B5C6E]/50 font-semibold italic">No products linked</span>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                
                {suppliers.length === 0 && !isLoading && (
                  <div className="col-span-full bg-white border-2 border-dashed border-[#F3C5D0] rounded-[20px] p-12 text-center shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                    <Building2 size={48} className="mx-auto text-[#7B5C6E]/40 mb-4" />
                    <h3 className="text-lg font-bold text-[#7B5C6E]">No Suppliers Found</h3>
                    <p className="text-[#7B5C6E]/60 mt-2 text-sm">Use the form on the left to add your first supplier partner.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Details Modal */}
      <AnimatePresence>
        {selectedSupplier && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-white border border-[#F3C5D0] rounded-[16px] max-w-2xl w-full overflow-hidden shadow-2xl"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-[#F3C5D0] flex justify-between items-center bg-[#FFF5F7]">
                <div>
                  <h3 className="text-lg font-bold text-[#2D2D2D] flex items-center gap-2">
                    <Building2 size={20} className="text-[#E91E8C]" />
                    {selectedSupplier.brand_name || selectedSupplier.name}
                  </h3>
                  <p className="text-xs text-[#7B5C6E] mt-0.5">Supplier Catalog & Stock levels</p>
                </div>
                <button onClick={() => setSelectedSupplier(null)} className="text-[#7B5C6E] hover:text-[#2D2D2D] cursor-pointer p-1">
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 max-h-[400px] overflow-y-auto space-y-4">
                {products.filter(p => p.supplier?._id === selectedSupplier._id || p.supplier === selectedSupplier._id).length === 0 ? (
                  <p className="text-center text-[#7B5C6E] py-8 font-medium">No products found linked to this supplier.</p>
                ) : (
                  <div className="divide-y divide-[#F3C5D0]/40">
                    {products.filter(p => p.supplier?._id === selectedSupplier._id || p.supplier === selectedSupplier._id).map(p => (
                      <div key={p._id} className="py-3 flex items-center gap-4 first:pt-0 last:pb-0">
                        <img 
                          src={p.image || (p.images && p.images[0]) || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=100'} 
                          alt={p.name} 
                          className="w-12 h-12 object-cover rounded-lg border border-[#F3C5D0]" 
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=100'; }}
                        />
                        <div className="flex-1">
                          <h4 className="text-sm font-bold text-[#2D2D2D] leading-tight">{p.name}</h4>
                          <p className="text-xs text-[#7B5C6E] mt-0.5">Category: {p.category?.name || 'General'}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-extrabold text-[#E91E8C]">Rs. {p.price?.toLocaleString()}</p>
                          <p className="text-xs text-[#7B5C6E] mt-0.5">Stock: {p.countInStock}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-[#F3C5D0] flex justify-end bg-[#FFF5F7]">
                <button
                  type="button"
                  onClick={() => setSelectedSupplier(null)}
                  className="btn-ghost px-5 py-2.5 text-sm cursor-pointer"
                >
                  Close Catalog
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SupplierManager;