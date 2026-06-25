import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { User, Lock, ArrowRight, Sparkles, Zap } from 'lucide-react';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const config = {
        headers: { 'Content-Type': 'application/json' },
      };

      // Call your Node.js Backend Login API
      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/login`,
        { email, password },
        config
      );

      // Save the generated JWT token and user details to the browser
      localStorage.setItem('userInfo', JSON.stringify(data));
      
      alert(`Welcome back, ${data.name || 'User'}!`);
      
      // Send the user directly back to their cart to finish checking out!
      navigate('/cart'); 

    } catch (error) {
      console.error("Login Error:", error);
      alert(error.response?.data?.message || "Invalid Email or Password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-grow items-center justify-center w-full">
      <div className="max-w-md w-full mx-auto px-4">
        <SEO title="Login" description="Sign in to your VocoMart account." keywords="login, sign in, vocomart" />
        
        <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-3xl p-8 md:p-10"
        >
          <div className="text-center mb-8">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="relative w-20 h-20 mx-auto mb-3"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-[#F85606] to-[#D97706] rounded-2xl blur-md opacity-50" />
              <img
                src="/logo.png"
                alt="VocoMart Logo"
                className="relative w-20 h-20 object-cover rounded-2xl border border-[#E2E8F0]/30 shadow-lg bg-white"
              />
            </motion.div>
            <h1 className="text-2xl font-black text-white tracking-tight flex items-center justify-center gap-1.5 mb-1">
              Voco<span className="text-[#F85606]">Mart</span>
            </h1>
            <span className="block text-[10px] font-bold text-[#F85606] tracking-[0.2em] uppercase mb-5">
              Premium Store
            </span>
            <h2 className="text-3xl font-black text-white tracking-tight">Welcome Back</h2>
            <p className="text-white/30 mt-2 text-sm">Sign in to complete your purchase</p>
          </div>

          <form onSubmit={submitHandler} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-white/40 mb-2 uppercase tracking-wider">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <User size={16} className="text-white/20" />
                </div>
                <input
                  type="email"
                  required
                  className="input-dark pl-icon-left"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  data-voice-field="email"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-white/40 uppercase tracking-wider">Password</label>
                <Link to="/forgot-password" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 transition-colors">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock size={16} className="text-white/20" />
                </div>
                <input
                  type="password"
                  required
                  className="input-dark pl-icon-left"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              type="submit"
              disabled={loading}
              className="w-full btn-primary py-3.5 rounded-xl flex items-center justify-center gap-2 mt-6 text-base"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </motion.button>
          </form>

          <div className="mt-8 text-center text-sm text-white/30">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 font-bold hover:text-indigo-300 transition-colors">
              Register here
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;