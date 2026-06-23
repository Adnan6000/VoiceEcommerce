import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { Mail, ArrowLeft, Send, CheckCircle } from 'lucide-react';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [message, setMessage] = useState('');

  const submitHandler = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const config = {
        headers: { 'Content-Type': 'application/json' },
      };

      const { data } = await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/api/users/forgotpassword`,
        { email },
        config
      );

      setSuccess(true);
      setMessage(data.data || 'A password reset link has been sent to your email address.');
    } catch (error) {
      console.error("Forgot Password Error:", error);
      setMessage(error.response?.data?.message || 'Something went wrong. Please check your email and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col flex-grow items-center justify-center w-full">
      <div className="max-w-md w-full mx-auto px-4">
        <SEO title="Reset Password" description="Request a password reset link." keywords="forgot password, reset password" />
        
        <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-3xl p-8 md:p-10"
        >
          <div className="mb-6">
            <Link to="/login" className="inline-flex items-center gap-2 text-xs font-bold text-white/40 hover:text-white transition-colors uppercase tracking-wider">
              <ArrowLeft size={14} /> Back to Login
            </Link>
          </div>

          <div className="text-center mb-8">
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-lg shadow-indigo-500/30"
            >
              {success ? <CheckCircle size={28} className="text-white animate-bounce" /> : <Mail size={28} className="text-white" />}
            </motion.div>
            <h2 className="text-3xl font-black text-white tracking-tight">Recover Password</h2>
            <p className="text-white/30 mt-2 text-sm">
              {success ? 'Link Sent successfully' : 'Enter your email address to request a reset link'}
            </p>
          </div>

          {message && (
            <div className={`p-4 rounded-xl border mb-6 text-sm text-center font-semibold ${
              success 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            }`}>
              {message}
            </div>
          )}

          {!success && (
            <form onSubmit={submitHandler} className="space-y-5">
              <div>
                <label className="block text-xs font-bold text-white/40 mb-2 uppercase tracking-wider">Email Address</label>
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
                  <>Send Reset Link <Send size={16} /></>
                )}
              </motion.button>
            </form>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default ForgotPassword;
