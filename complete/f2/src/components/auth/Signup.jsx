import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Signup({ onNavigate }) {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    
    try {
      const response = await fetch('http://localhost:5000/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong during signup');
      }

      setSuccess('Account created successfully! Redirecting to login...');
      setTimeout(() => onNavigate('login'), 2000);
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
        className="w-full max-w-md bg-glass border border-border rounded-3xl p-8 backdrop-blur-3xl shadow-2xl"
      >
        <h2 className="text-3xl font-medium tracking-tight text-text-primary mb-2 text-center transition-colors">Create Account</h2>
        <p className="text-text-muted text-center mb-8 transition-colors">Join GlobeTrotter to plan your next trip.</p>
        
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
            <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Full Name</label>
            <div className="relative group">
              <User className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
              <input 
                type="text" 
                required
                className="w-full bg-bg-card border border-border rounded-xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Email Address</label>
            <div className="relative group">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
              <input 
                type="email" 
                required
                className="w-full bg-bg-card border border-border rounded-xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner"
                value={formData.email}
                onChange={(e) => setFormData({...formData, email: e.target.value})}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Password</label>
            <div className="relative group">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
              <input 
                type="password" 
                required
                className="w-full bg-bg-card border border-border rounded-xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner"
                value={formData.password}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium whitespace-nowrap shadow-xl active:scale-95 disabled:opacity-50 mt-2"
          >
            {loading ? 'Creating account...' : 'Sign Up'} <ArrowRight className="w-4 h-4" />
          </button>
        </form>
        
        <p className="text-center text-sm text-text-muted mt-6 transition-colors">
          Already have an account? <button onClick={() => onNavigate('login')} className="text-accent font-medium hover:underline">Sign In</button>
        </p>
      </motion.div>
    </div>
  );
}
