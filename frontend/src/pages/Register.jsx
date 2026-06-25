import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { User, Lock, Mail, ArrowRight, Sparkles, Eye, EyeOff, Shield } from 'lucide-react';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const validateForm = () => {
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const submitHandler = async (e) => {
    e.preventDefault();
    setError('');

    if (!validateForm()) return;

    setLoading(true);

    try {
      const config = {
        headers: { 'Content-Type': 'application/json' },
      };

      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/users`,
        { name, email, password },
        config
      );

      localStorage.setItem('userInfo', JSON.stringify(data));

      await new Promise(resolve => setTimeout(resolve, 500));
      navigate('/cart');

    } catch (error) {
      console.error("Registration Error:", error);
      setError(error.response?.data?.message || "Failed to register. Email might already exist.");
    } finally {
      setLoading(false);
    }
  };

  const passwordStrength = () => {
    if (password.length === 0) return 0;
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]/) && password.match(/[A-Z]/)) strength++;
    if (password.match(/\d/)) strength++;
    if (password.match(/[^a-zA-Z\d]/)) strength++;
    return strength;
  };

  return (
    <div className="flex flex-col flex-grow items-center justify-center w-full min-h-[80vh]">
      <div className="max-w-md w-full mx-auto px-4">
        <SEO title="Register" description="Create a new account at VocoMart." keywords="register, sign up, vocomart" />

        <motion.div
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
        >
          <div className="glass-card p-8 md:p-10">
            {/* Header */}
            <div className="text-center mb-8">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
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
              <h2 className="text-3xl font-black text-white tracking-tight">Create Account</h2>
              <p className="text-white/30 mt-2 text-sm">Join VocoMart & experience voice shopping</p>
            </div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-6"
              >
                <p className="text-red-400 text-sm font-medium">{error}</p>
              </motion.div>
            )}

            <form onSubmit={submitHandler} className="space-y-5">
              {/* Name Field */}
              <div>
                <label className="block text-xs font-bold text-white/40 mb-2 uppercase tracking-wider">
                  Full Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User size={16} className="text-white/20" />
                  </div>
                  <input
                    type="text"
                    required
                    className="input-dark pl-icon-left"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    data-voice-field="name"
                  />
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label className="block text-xs font-bold text-white/40 mb-2 uppercase tracking-wider">
                  Email Address
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Mail size={16} className="text-white/20" />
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

              {/* Password Field */}
              <div>
                <label className="block text-xs font-bold text-white/40 mb-2 uppercase tracking-wider">
                  Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Lock size={16} className="text-white/20" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength="6"
                    className="input-dark pl-icon-left pr-12"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-white/20 hover:text-white/60 transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {/* Password Strength Indicator */}
                {password && (
                  <div className="mt-2">
                    <div className="flex gap-1">
                      {[1, 2, 3, 4].map(i => (
                        <div
                          key={i}
                          className={`h-1 flex-1 rounded-full transition-all ${i <= passwordStrength()
                              ? i <= 2 ? 'bg-red-400' : i === 3 ? 'bg-yellow-400' : 'bg-green-400'
                              : 'bg-white/10'
                            }`}
                        />
                      ))}
                    </div>
                    <p className="text-[10px] text-white/20 mt-1">
                      {passwordStrength() <= 2 ? 'Weak' : passwordStrength() === 3 ? 'Medium' : 'Strong'} password
                    </p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-bold text-white/40 mb-2 uppercase tracking-wider">
                  Confirm Password
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Shield size={16} className="text-white/20" />
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    className={`input-dark pl-icon-left ${confirmPassword && password !== confirmPassword ? 'border-red-500' : ''
                      }`}
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                  {confirmPassword && password === confirmPassword && (
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 text-green-400">
                      <Sparkles size={16} />
                    </div>
                  )}
                </div>
              </div>

              {/* Terms */}
              <div className="flex items-start gap-2.5">
                <input type="checkbox" required className="mt-1 w-4 h-4 rounded border-white/20 bg-white/5 text-cyan-400 focus:ring-cyan-400 focus:ring-offset-slate-900 cursor-pointer" />
                <span className="text-xs text-white/30 leading-snug">
                  I agree to the{' '}
                  <a href="#" className="text-cyan-400 hover:text-cyan-300">Terms of Service</a>
                  {' '}and{' '}
                  <a href="#" className="text-cyan-400 hover:text-cyan-300">Privacy Policy</a>
                </span>
              </div>

              {/* Submit Button */}
              <motion.button
                whileTap={{ scale: 0.97 }}
                type="submit"
                disabled={loading}
                className="w-full btn-accent py-3.5 rounded-xl flex items-center justify-center gap-2 mt-6 text-base font-bold"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>Create Account <ArrowRight size={18} /></>
                )}
              </motion.button>
            </form>

            {/* Login Link */}
            <div className="mt-8 text-center text-sm">
              <span className="text-white/30">Already have an account?</span>{' '}
              <Link to="/login" className="text-cyan-400 font-bold hover:text-cyan-300 transition-colors">
                Sign in here
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;