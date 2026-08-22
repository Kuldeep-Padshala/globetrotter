import React, { useState } from 'react';
import { KeyRound, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function OtpVerification({ onNavigate }) {
  const [otpCode, setOtpCode] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const email = localStorage.getItem('resetEmail') || '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (!email) {
      setError('Email session lost. Please go back and request OTP again.');
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otpCode })
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Invalid OTP');
      }

      setSuccess('Verification successful! Proceed to reset password...');
      setTimeout(() => onNavigate('new_password'), 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-160px)] px-4">
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="w-full max-w-md bg-glass border border-border rounded-3xl p-8 backdrop-blur-3xl shadow-2xl relative"
      >
        <button 
          onClick={() => onNavigate('forgot_password')}
          className="absolute top-6 left-6 text-text-muted hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>

        <h2 className="text-3xl font-medium tracking-tight text-text-primary mb-2 text-center transition-colors mt-4">Verify OTP</h2>
        <p className="text-text-muted text-center mb-8 transition-colors">Enter the 6-digit code sent to {email || 'your email'}.</p>
        
        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-xl mb-6 text-sm">
            {error}
          </div>
        )}
        
        {success && (
          <div className="bg-green-500/10 border border-green-500/20 text-green-500 px-4 py-3 rounded-xl mb-6 text-sm">
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">6-Digit OTP</label>
            <div className="relative group">
              <KeyRound className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
              <input 
                type="text" 
                maxLength={6}
                required
                className="w-full bg-bg-card border border-border rounded-xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner tracking-widest font-mono text-center text-lg"
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="000000"
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium whitespace-nowrap shadow-xl active:scale-95 disabled:opacity-50 mt-2"
          >
            {loading ? 'Verifying...' : 'Verify OTP'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>
      </motion.div>
    </div>
  );
}
