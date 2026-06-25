import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { Megaphone, Image, Mail, Plus, Trash2, Save, Download, Sparkles, Check } from 'lucide-react';

const AdminMarketing = () => {
    const [activeTab, setActiveTab] = useState('announcement');
    const [loading, setLoading] = useState(false);

    // Announcement state
    const [announcement, setAnnouncement] = useState({
        text: '',
        link: '',
        isActive: true
    });

    // Banners state
    const [banners, setBanners] = useState([]);
    const [newBanner, setNewBanner] = useState({
        imageUrl: '',
        title: '',
        subtitle: '',
        ctaText: 'Shop Now',
        ctaLink: '',
        displayOrder: '0'
    });
    const [showBannerForm, setShowBannerForm] = useState(false);

    // Email count state
    const [emailCount, setEmailCount] = useState(0);

    const getHeaders = () => {
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        return {
            headers: {
                Authorization: `Bearer ${userInfo?.token}`
            }
        };
    };

    // Fetch Announcement
    const fetchAnnouncement = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/marketing/announcements`);
            if (data) {
                setAnnouncement({
                    text: data.text || '',
                    link: data.link || '',
                    isActive: data.isActive !== undefined ? data.isActive : true
                });
            }
        } catch (error) {
            console.error('Error fetching announcement:', error);
        } finally {
            setLoading(false);
        }
    };

    // Fetch Banners
    const fetchBanners = async () => {
        try {
            setLoading(true);
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/marketing/banners`);
            setBanners(data);
        } catch (error) {
            console.error('Error fetching banners:', error);
        } finally {
            setLoading(false);
        }
    };

    // Load initial data
    useEffect(() => {
        if (activeTab === 'announcement') {
            fetchAnnouncement();
        } else if (activeTab === 'banners') {
            fetchBanners();
        } else if (activeTab === 'emails') {
            // Count unique customers / users
            const fetchEmailCount = async () => {
                try {
                    setLoading(true);
                    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                    const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                    const { data: users } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users`, config);
                    setEmailCount(users.length);
                } catch (error) {
                    console.error('Error counting users:', error);
                } finally {
                    setLoading(false);
                }
            };
            fetchEmailCount();
        }
    }, [activeTab]);

    // Save Announcement
    const handleSaveAnnouncement = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const { data } = await axios.put(
                `${import.meta.env.VITE_BACKEND_URL}/api/marketing/announcements`,
                announcement,
                getHeaders()
            );
            alert('Announcement bar updated successfully!');
        } catch (error) {
            console.error('Error saving announcement:', error);
            alert(error.response?.data?.message || 'Error saving announcement');
        } finally {
            setLoading(false);
        }
    };

    // Add Banner
    const handleAddBanner = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            await axios.post(
                `${import.meta.env.VITE_BACKEND_URL}/api/marketing/banners`,
                newBanner,
                getHeaders()
            );
            fetchBanners();
            setNewBanner({
                imageUrl: '',
                title: '',
                subtitle: '',
                ctaText: 'Shop Now',
                ctaLink: '',
                displayOrder: '0'
            });
            setShowBannerForm(false);
            alert('Promotional banner added successfully!');
        } catch (error) {
            console.error('Error adding banner:', error);
            alert(error.response?.data?.message || 'Error adding banner');
        } finally {
            setLoading(false);
        }
    };

    // Delete Banner
    const handleDeleteBanner = async (id) => {
        if (window.confirm('Are you sure you want to delete this banner?')) {
            try {
                setLoading(true);
                await axios.delete(
                    `${import.meta.env.VITE_BACKEND_URL}/api/marketing/banners/${id}`,
                    getHeaders()
                );
                fetchBanners();
                alert('Banner removed successfully!');
            } catch (error) {
                console.error('Error deleting banner:', error);
                alert(error.response?.data?.message || 'Error deleting banner');
            } finally {
                setLoading(false);
            }
        }
    };

    // Export CSV
    const handleExportCSV = () => {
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
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-6">
                <div>
                    <h1 className="text-3xl font-black text-[#2D2D2D] flex items-center gap-3">
                        <Sparkles size={28} className="text-[#0F5132]" />
                        Marketing Center
                    </h1>
                    <p className="text-[#475569] mt-1 font-medium">Control homepage promotions, banners, and campaigns</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[#E2E8F0] gap-2">
                <button
                    onClick={() => setActiveTab('announcement')}
                    className={`px-5 py-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${activeTab === 'announcement' ? 'border-[#0F5132] text-[#0F5132]' : 'border-transparent text-[#475569] hover:text-[#0F5132]'}`}
                >
                    <Megaphone size={16} /> Announcement Bar
                </button>
                <button
                    onClick={() => setActiveTab('banners')}
                    className={`px-5 py-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${activeTab === 'banners' ? 'border-[#0F5132] text-[#0F5132]' : 'border-transparent text-[#475569] hover:text-[#0F5132]'}`}
                >
                    <Image size={16} /> Promotional Banners
                </button>
                <button
                    onClick={() => setActiveTab('emails')}
                    className={`px-5 py-3 text-sm font-semibold flex items-center gap-2 border-b-2 transition-all cursor-pointer ${activeTab === 'emails' ? 'border-[#0F5132] text-[#0F5132]' : 'border-transparent text-[#475569] hover:text-[#0F5132]'}`}
                >
                    <Mail size={16} /> Email Campaigns
                </button>
            </div>

            {/* Tab Content */}
            <div className="pt-2">
                {activeTab === 'announcement' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] max-w-xl">
                        <h3 className="text-xl font-bold text-[#2D2D2D] mb-2">Homepage Announcement Bar</h3>
                        <p className="text-[#475569] text-xs leading-relaxed mb-6">
                            This banner sits at the very top of the store homepage. Use it to announce site-wide sales, coupon codes, shipping details, or special hours.
                        </p>

                        <form onSubmit={handleSaveAnnouncement} className="space-y-4">
                            <div>
                                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Announcement Text</label>
                                <input
                                    type="text"
                                    required
                                    value={announcement.text}
                                    onChange={(e) => setAnnouncement({ ...announcement, text: e.target.value })}
                                    className="input-dark text-sm"
                                    placeholder="e.g. 🎉 Mid-Summer Sale! Use code SUMMER20 for 10% Off!"
                                />
                            </div>
                            <div>
                                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Banner Redirect Link (Optional)</label>
                                <input
                                    type="text"
                                    value={announcement.link}
                                    onChange={(e) => setAnnouncement({ ...announcement, link: e.target.value })}
                                    className="input-dark text-sm"
                                    placeholder="e.g. /?search=summer"
                                />
                            </div>
                            <div className="flex items-center gap-2 pt-2">
                                <input
                                    type="checkbox"
                                    id="announcement-active"
                                    checked={announcement.isActive}
                                    onChange={(e) => setAnnouncement({ ...announcement, isActive: e.target.checked })}
                                    className="w-4 h-4 accent-[#0F5132]"
                                />
                                <label htmlFor="announcement-active" className="text-sm font-semibold text-[#2D2D2D]">Show Announcement Bar to customers</label>
                            </div>

                            <div className="pt-4 border-t border-[#E2E8F0]/40 flex justify-end">
                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn-primary px-6 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer"
                                >
                                    <Save size={16} /> Save Changes
                                </button>
                            </div>
                        </form>
                    </motion.div>
                )}

                {activeTab === 'banners' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                        <div className="flex justify-between items-center bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                            <div>
                                <h3 className="text-xl font-bold text-[#2D2D2D]">Promotional Hero Banners</h3>
                                <p className="text-[#475569] text-xs mt-1">Configure slide graphics and call-to-actions displayed on the homepage slider.</p>
                            </div>
                            <button
                                onClick={() => setShowBannerForm(true)}
                                className="btn-primary px-5 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer"
                            >
                                <Plus size={16} /> Add Slide Banner
                            </button>
                        </div>

                        {/* Slide Creator Modal Form */}
                        <AnimatePresence>
                            {showBannerForm && (
                                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        className="bg-white border border-[#E2E8F0] rounded-[16px] max-w-lg w-full overflow-hidden shadow-2xl"
                                    >
                                        <div className="px-6 py-4 border-b border-[#E2E8F0] flex justify-between items-center bg-[#F8FAFC]">
                                            <h3 className="text-lg font-bold text-[#2D2D2D] flex items-center gap-2">
                                                <Image size={20} className="text-[#0F5132]" />
                                                Add Hero Slide Banner
                                            </h3>
                                            <button onClick={() => setShowBannerForm(false)} className="text-[#475569] hover:text-[#2D2D2D] cursor-pointer">
                                                <X size={20} />
                                            </button>
                                        </div>

                                        <form onSubmit={handleAddBanner} className="p-6 space-y-4">
                                            <div>
                                                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Slide Title</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={newBanner.title}
                                                    onChange={(e) => setNewBanner({ ...newBanner, title: e.target.value })}
                                                    className="input-dark text-sm"
                                                    placeholder="e.g. Elegant Eid Collection"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Slide Subtitle</label>
                                                <input
                                                    type="text"
                                                    value={newBanner.subtitle}
                                                    onChange={(e) => setNewBanner({ ...newBanner, subtitle: e.target.value })}
                                                    className="input-dark text-sm"
                                                    placeholder="e.g. Up to 40% Off on Premium Shalwar Kameez"
                                                />
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Banner Image URL</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={newBanner.imageUrl}
                                                    onChange={(e) => setNewBanner({ ...newBanner, imageUrl: e.target.value })}
                                                    className="input-dark text-sm"
                                                    placeholder="e.g. https://images.unsplash.com/photo-..."
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">CTA Button Text</label>
                                                    <input
                                                        type="text"
                                                        value={newBanner.ctaText}
                                                        onChange={(e) => setNewBanner({ ...newBanner, ctaText: e.target.value })}
                                                        className="input-dark text-sm"
                                                        placeholder="Shop Now"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">CTA Button Link</label>
                                                    <input
                                                        type="text"
                                                        value={newBanner.ctaLink}
                                                        onChange={(e) => setNewBanner({ ...newBanner, ctaLink: e.target.value })}
                                                        className="input-dark text-sm"
                                                        placeholder="e.g. /?search=eid"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="text-[11px] font-bold text-[#475569] uppercase tracking-wider mb-2 block">Display Order</label>
                                                <input
                                                    type="number"
                                                    value={newBanner.displayOrder}
                                                    onChange={(e) => setNewBanner({ ...newBanner, displayOrder: e.target.value })}
                                                    className="input-dark text-sm"
                                                    placeholder="0"
                                                />
                                            </div>

                                            <div className="flex justify-end gap-3 pt-4 border-t border-[#E2E8F0] mt-6">
                                                <button
                                                    type="button"
                                                    onClick={() => setShowBannerForm(false)}
                                                    className="btn-ghost px-5 py-2.5 text-sm cursor-pointer"
                                                >
                                                    Cancel
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={loading}
                                                    className="btn-primary px-6 py-2.5 text-sm font-bold flex items-center gap-2 cursor-pointer"
                                                >
                                                    Add Banner
                                                </button>
                                            </div>
                                        </form>
                                    </motion.div>
                                </div>
                            )}
                        </AnimatePresence>

                        {/* List Banners */}
                        {banners.length === 0 ? (
                            <div className="bg-white border border-[#E2E8F0] rounded-[14px] p-12 text-center shadow-[0_4px_16px_rgba(233,30,99,0.08)]">
                                <Image size={48} className="mx-auto text-[#475569]/40 mb-4" />
                                <p className="text-[#475569] font-medium">No banners uploaded yet. Click Add Slide Banner to upload.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {banners.map((banner) => (
                                    <div key={banner._id} className="bg-white border border-[#E2E8F0] rounded-[14px] overflow-hidden shadow-[0_4px_16px_rgba(233,30,99,0.08)] flex flex-col justify-between hover:scale-[1.01] transition-transform">
                                        <div className="relative h-48 bg-slate-100">
                                            <img
                                                src={banner.imageUrl}
                                                alt={banner.title}
                                                className="w-full h-full object-cover"
                                                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600'; }}
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex flex-col justify-end text-white">
                                                <h4 className="font-bold text-lg">{banner.title}</h4>
                                                <p className="text-xs text-white/80">{banner.subtitle}</p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteBanner(banner._id)}
                                                className="absolute top-4 right-4 bg-red-500 hover:bg-red-600 text-white p-2 rounded-full shadow-lg transition-colors cursor-pointer"
                                                title="Delete slide"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                        <div className="p-4 bg-[#F8FAFC]/40 border-t border-[#E2E8F0]/40 flex justify-between items-center text-xs text-[#475569] font-semibold">
                                            <span>Link: <strong className="text-[#2D2D2D]">{banner.ctaLink || '/'}</strong></span>
                                            <span>Display Order: <strong className="text-[#0F5132]">{banner.displayOrder}</strong></span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </motion.div>
                )}

                {activeTab === 'emails' && (
                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="bg-white border border-[#E2E8F0] rounded-[14px] p-6 shadow-[0_4px_16px_rgba(233,30,99,0.08)] max-w-xl">
                        <h3 className="text-xl font-bold text-[#2D2D2D] mb-2 flex items-center gap-2">
                            <Mail className="text-[#0F5132]" /> Customer Email Contacts
                        </h3>
                        <p className="text-[#475569] text-xs leading-relaxed mb-6">
                            Export active customer emails and registered usernames into a structured CSV format. You can upload this CSV to third-party tools like Mailchimp or Brevo for email campaigns and newsletters.
                        </p>

                        <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-4 flex items-center justify-between mb-6">
                            <div>
                                <span className="block text-[11px] text-[#475569] uppercase font-bold tracking-wider">Total Unique Emails</span>
                                <span className="text-2xl font-black text-[#2D2D2D]">{emailCount} Accounts</span>
                            </div>
                            <button
                                onClick={handleExportCSV}
                                className="btn-primary px-5 py-2.5 text-sm font-bold flex items-center gap-2 shadow-md cursor-pointer"
                            >
                                <Download size={16} /> Export CSV List
                            </button>
                        </div>

                        <div className="space-y-2 text-xs text-[#475569]">
                            <h4 className="font-bold text-[#2D2D2D]">CSV Format Details:</h4>
                            <ul className="list-disc pl-4 space-y-1">
                                <li>Field columns: <code>Email</code>, <code>Name</code></li>
                                <li>Automatically cleans duplicate email registrations across orders</li>
                                <li>Escapes comma formatting for names containing commas</li>
                            </ul>
                        </div>
                    </motion.div>
                )}
            </div>
        </div>
    );
};

export default AdminMarketing;
