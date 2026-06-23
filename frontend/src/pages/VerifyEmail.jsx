import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { CheckCircle2, XCircle, Loader2, ArrowRight } from 'lucide-react';
import SEO from '../components/SEO';
import { motion } from 'framer-motion';

const VerifyEmail = () => {
  const { token } = useParams();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');

  useEffect(() => {
    const verifyUserEmail = async () => {
      try {
        const { data } = await axios.get(
          `${import.meta.env.VITE_BACKEND_URL}/api/users/verify/${token}`
        );
        
        setStatus('success');
        setMessage(data.message || 'Your email address was verified successfully!');
        
        // Update stored user info verification state if applicable
        const userInfo = JSON.parse(localStorage.getItem('userInfo'));
        if (userInfo) {
          userInfo.isVerified = true;
          localStorage.setItem('userInfo', JSON.stringify(userInfo));
          // Dispatch custom event to notify Navbar of verification state change
          window.dispatchEvent(new Event('storage'));
        }
      } catch (error) {
        console.error("Verification Error:", error);
        setStatus('error');
        setMessage(error.response?.data?.message || 'The verification link is invalid or has expired.');
      }
    };

    if (token) {
      verifyUserEmail();
    }
  }, [token]);

  return (
    <div className="flex flex-col flex-grow items-center justify-center w-full">
      <div className="max-w-md w-full mx-auto px-4">
        <SEO title="Verify Email" description="Verify your email address." keywords="verify email, activation" />
        
        <motion.div 
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="glass rounded-3xl p-8 md:p-10 text-center"
        >
          {status === 'verifying' && (
            <div className="space-y-6 py-8">
              <Loader2 size={48} className="animate-spin text-indigo-400 mx-auto" />
              <h2 className="text-2xl font-black text-white">Verifying Email...</h2>
              <p className="text-white/30 text-sm">Please wait while we confirm your email address</p>
            </div>
          )}

          {status === 'success' && (
            <div className="space-y-6">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 100 }}
                className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-full flex items-center justify-center mx-auto text-emerald-400"
              >
                <CheckCircle2 size={32} />
              </motion.div>
              <h2 className="text-3xl font-black text-white">Verification Complete!</h2>
              <p className="text-emerald-400 font-semibold text-sm px-4">{message}</p>
              
              <div className="pt-4">
                <Link 
                  to="/" 
                  className="btn-primary py-3 px-6 rounded-xl inline-flex items-center gap-2 font-bold text-sm"
                >
                  Go to Shop <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="space-y-6">
              <motion.div 
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 100 }}
                className="w-16 h-16 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto text-red-400"
              >
                <XCircle size={32} />
              </motion.div>
              <h2 className="text-3xl font-black text-white">Verification Failed</h2>
              <p className="text-red-400 font-semibold text-sm px-4">{message}</p>
              
              <div className="pt-4">
                <Link 
                  to="/" 
                  className="btn-primary py-3 px-6 rounded-xl inline-flex items-center gap-2 font-bold text-sm"
                >
                  Back to Home <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default VerifyEmail;
