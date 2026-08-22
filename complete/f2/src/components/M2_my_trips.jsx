import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Calendar, Users, MoreVertical, Plus, Filter, Search, ArrowRight, Wallet } from 'lucide-react';

export default function M2MyTrips({ onNavigate, setActiveTripId, currency = '$' }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [trips, setTrips] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await fetch('http://localhost:5000/api/trips', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok && Array.isArray(data)) {
          setTrips(data);
        } else {
          setTrips([]);
        }
      } catch (error) {
        console.error('Error fetching trips:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, []);

  const filteredTrips = trips.filter(t => {
    if (activeFilter === 'All') return true;
    if (activeFilter === 'Upcoming') return t.Status === 'planning' || t.Status === 'active';
    if (activeFilter === 'Past') return t.Status === 'completed';
    return true;
  });

  return (
    <div className="min-h-screen px-4 md:px-8 py-12 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
        <div>
          <motion.h1 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} 
            className="text-4xl md:text-5xl font-bold text-text-primary tracking-tight mb-3"
          >
            My Trips
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
            className="text-text-muted text-lg"
          >
            Manage and revisit your past, present, and future adventures.
          </motion.p>
        </div>
        <motion.button 
          initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}
          onClick={() => onNavigate('create_trip')}
          className="flex items-center gap-2 px-6 py-3.5 bg-text-primary text-bg-main rounded-2xl hover:scale-105 active:scale-95 transition-all shadow-xl font-medium"
        >
          <Plus className="w-5 h-5" />
          <span>Create New Trip</span>
        </motion.button>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-8">
        <div className="flex bg-glass border border-border rounded-xl p-1 w-full md:w-auto">
          {['All', 'Upcoming', 'Past'].map(filter => (
            <button
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`flex-1 md:flex-none px-6 py-2 rounded-lg text-sm font-medium transition-all ${
                activeFilter === filter 
                  ? 'bg-text-primary text-bg-main shadow-md' 
                  : 'text-text-secondary hover:text-text-primary hover:bg-glass-hover'
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
        <div className="relative w-full md:w-64 group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted group-focus-within:text-text-primary transition-colors" />
          <input 
            type="text" 
            placeholder="Search trips..."
            className="w-full bg-glass border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent transition-all"
          />
        </div>
      </div>

      {loading ? (
        <div className="text-center text-text-muted py-20">Loading your itineraries...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTrips.map((trip, i) => (
            <motion.div
              key={trip.TripID}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => {
                setActiveTripId(trip.TripID);
                onNavigate('view');
              }}
              className="group bg-glass border border-border rounded-3xl overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition-all cursor-pointer backdrop-blur-md"
            >
              <div className="h-48 relative overflow-hidden">
                <img 
                  src={trip.CoverImageUrl || 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80'} 
                  alt={trip.Name} 
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-bg-card via-transparent to-transparent opacity-80" />
                <div className="absolute top-4 right-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md ${
                    trip.Status === 'active' || trip.Status === 'planning' 
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30' 
                      : 'bg-glass text-text-secondary border border-border'
                  }`}>
                    {trip.Status.toUpperCase()}
                  </span>
                </div>
              </div>
              <div className="p-6">
                <h3 className="text-xl font-bold text-text-primary mb-2 group-hover:text-accent transition-colors">{trip.Name}</h3>
                <div className="flex flex-col gap-3 mb-6">
                  <div className="flex items-center text-text-secondary text-sm gap-2">
                    <Calendar className="w-4 h-4 opacity-70" />
                    <span>{new Date(trip.StartDate).toLocaleDateString()} - {new Date(trip.EndDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center text-text-secondary text-sm gap-2">
                    <Wallet className="w-4 h-4 opacity-70" />
                    <span>Budget: {currency}{trip.TotalBudget}</span>
                  </div>
                </div>
                <div className="pt-4 border-t border-border flex items-center justify-between">
                  <span className="text-sm font-medium text-accent">View Itinerary</span>
                  <div className="w-8 h-8 rounded-full bg-glass-hover flex items-center justify-center group-hover:bg-accent group-hover:text-white transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
          {filteredTrips.length === 0 && (
            <div className="col-span-full py-20 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-glass border border-border rounded-full flex items-center justify-center mb-4">
                <MapPin className="w-8 h-8 text-text-muted" />
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-2">No trips found</h3>
              <p className="text-text-muted">You don't have any trips matching this filter.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
