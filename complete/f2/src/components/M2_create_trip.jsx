import React, { useState } from 'react';
import { Calendar, FileText, Map, Save, Image as ImageIcon, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function M2CreateTrip({ onNavigate }) {
  const [formData, setFormData] = useState({
    name: '',
    startDate: '',
    endDate: '',
    description: '',
  });

  const [loading, setLoading] = useState(false);

  const handleSave = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('http://localhost:5000/api/trips', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        onNavigate('builder');
      } else {
        console.error('Failed to create trip');
      }
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="px-8 transition-colors">
      <div className="max-w-3xl mx-auto">
        <header className="mb-12">
          <motion.button 
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-text-muted hover:text-text-primary transition-colors mb-6 text-sm"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </motion.button>
          
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl font-medium tracking-tight text-text-primary mb-2 transition-colors"
          >
            Create New Trip
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-text-muted text-lg transition-colors"
          >
            Start your next great adventure by setting up the basics.
          </motion.p>
        </header>

        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-glass border border-border rounded-3xl p-8 backdrop-blur-3xl shadow-xl transition-colors space-y-8"
        >
          {/* Cover Photo Upload */}
          <div>
            <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Cover Photo (Optional)</label>
            <div className="w-full h-48 border-2 border-dashed border-border rounded-2xl flex flex-col items-center justify-center bg-bg-card/50 hover:bg-glass-hover hover:border-accent transition-all cursor-pointer group">
              <ImageIcon className="w-8 h-8 text-text-muted group-hover:text-accent transition-colors mb-2" />
              <span className="text-sm text-text-primary font-medium transition-colors">Click to upload a cover image</span>
              <span className="text-xs text-text-muted mt-1 transition-colors">JPG, PNG up to 5MB</span>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Trip Name</label>
              <div className="relative group">
                <Map className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
                <input 
                  type="text" 
                  placeholder="e.g. Summer Backpacking in Europe" 
                  className="w-full bg-bg-card border border-border rounded-2xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Start Date</label>
                <div className="relative group">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
                  <input 
                    type="date" 
                    className="w-full bg-bg-card border border-border rounded-2xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner"
                    value={formData.startDate}
                    onChange={(e) => setFormData({...formData, startDate: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">End Date</label>
                <div className="relative group">
                  <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
                  <input 
                    type="date" 
                    className="w-full bg-bg-card border border-border rounded-2xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner"
                    value={formData.endDate}
                    onChange={(e) => setFormData({...formData, endDate: e.target.value})}
                  />
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Description</label>
              <div className="relative group">
                <FileText className="absolute left-4 top-4 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
                <textarea 
                  placeholder="What's the main goal of this trip?" 
                  className="w-full bg-bg-card border border-border rounded-2xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner resize-none h-32"
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-6">
            <button 
              onClick={handleSave}
              disabled={!formData.name || !formData.startDate}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium whitespace-nowrap shadow-xl hover:scale-105 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Save className="w-5 h-5" />
              <span>Save & Continue</span>
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
