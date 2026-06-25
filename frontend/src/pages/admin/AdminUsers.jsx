import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Users, Search, User, Mail, Shield, Calendar,
    Loader2, Trash2, UserX, UserCheck
} from 'lucide-react';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
            const { data } = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/users`, config);
            setUsers(data);
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                const userInfo = JSON.parse(localStorage.getItem('userInfo'));
                const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };
                await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/users/${id}`, config);
                setUsers(users.filter(u => u._id !== id));
            } catch (error) {
                alert(error.response?.data?.message || 'Failed to delete user');
            }
        }
    };

    const filteredUsers = users.filter(user =>
        user.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
                <div>
                    <h1 className="text-3xl font-black text-white flex items-center gap-3">
                        <Users size={28} className="text-amber-400" />
                        Users
                    </h1>
                    <p className="text-white/30 mt-1">{users.length} registered users</p>
                </div>
            </motion.div>

            {/* Search */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="glass-card p-4"
            >
                <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                    <input
                        type="text"
                        placeholder="Search users by name or email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="input-dark input-with-icon text-sm"
                    />
                </div>
            </motion.div>

            {/* Users Grid */}
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
            >
                {loading ? (
                    <div className="col-span-full flex justify-center h-64 items-center">
                        <Loader2 size={32} className="animate-spin text-amber-400" />
                    </div>
                ) : filteredUsers.length === 0 ? (
                    <div className="col-span-full glass-card p-16 text-center">
                        <Users size={48} className="text-white/10 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-white/40">No users found</h3>
                    </div>
                ) : (
                    <AnimatePresence>
                        {filteredUsers.map((user, index) => (
                            <motion.div
                                key={user._id}
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.95 }}
                                transition={{ delay: index * 0.05 }}
                                className="glass-card p-5"
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                                        <User size={22} className="text-white" />
                                    </div>
                                    {user.isAdmin && (
                                        <span className="badge badge-pink">
                                            <Shield size={10} /> Admin
                                        </span>
                                    )}
                                </div>

                                <h3 className="text-lg font-bold text-white mb-1">{user.name}</h3>

                                <div className="space-y-2 mb-4">
                                    <p className="text-xs text-white/30 flex items-center gap-2">
                                        <Mail size={12} className="text-blue-400" />
                                        {user.email}
                                    </p>
                                    <p className="text-xs text-white/30 flex items-center gap-2">
                                        <Calendar size={12} className="text-blue-400" />
                                        Joined {new Date(user.createdAt).toLocaleDateString()}
                                    </p>
                                </div>

                                <button
                                    onClick={() => handleDelete(user._id)}
                                    className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-red-400/5 text-red-400/60 hover:bg-red-400/10 hover:text-red-400 transition-all text-xs font-bold border border-red-400/10"
                                >
                                    <Trash2 size={14} /> Remove User
                                </button>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                )}
            </motion.div>
        </div>
    );
};

export default AdminUsers;