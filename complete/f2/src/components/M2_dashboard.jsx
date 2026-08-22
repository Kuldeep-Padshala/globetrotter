import React, { useState, useEffect } from 'react';
import { Compass, MapPin, Calendar, ArrowRight, Plus } from 'lucide-react';
import { motion } from 'framer-motion';

const RECOMMENDED_CITIES = [
  { id: 'c2', name: 'Kyoto', country: 'Japan', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=400&q=80' },
  { id: 'c3', name: 'Cape Town', country: 'South Africa', image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=400&q=80' },
  { id: 'c4', name: 'New York City', country: 'USA', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=400&q=80' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export default function M2Dashboard({ onNavigate, setActiveTripId, currency = '$' }) {
  let user = { name: 'Traveler' };
  try {
    const storedUser = localStorage.getItem('user');
    if (storedUser && storedUser !== 'undefined') {
      user = JSON.parse(storedUser);
    }
  } catch (e) {
    console.error('Error parsing user from localStorage', e);
  }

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

  return (
    <div className="flex flex-col min-h-screen pb-24">
      <div className="px-8 mt-12 transition-colors">
        <div className="max-w-6xl mx-auto">
          
          <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10">
            <div>
              <motion.h1 
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
                className="text-4xl font-medium tracking-tight text-text-primary mb-2 transition-colors drop-shadow-md"
              >
                Welcome back, {user?.name ? user.name.split(' ')[0] : 'Traveler'}.
              </motion.h1>
              <motion.p 
                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
                className="text-text-muted text-lg transition-colors"
              >
                You have {trips.length} upcoming trips planned. Where to next?
              </motion.p>
            </div>
            <motion.button 
              initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
              onClick={() => onNavigate('create_trip')}
              className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium whitespace-nowrap shadow-xl hover:scale-105 active:scale-95"
            >
              <Plus className="w-5 h-5" />
              <span>Plan New Trip</span>
            </motion.button>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2 transition-colors">
                  <Compass className="w-5 h-5 text-accent" />
                  Recent Itineraries
                </h2>
                <button 
                  onClick={() => onNavigate('my_trips')}
                  className="text-sm font-medium text-text-muted hover:text-accent transition-colors flex items-center gap-1"
                >
                  View all <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {loading ? (
                <div className="text-text-muted">Loading trips...</div>
              ) : (
                <motion.div 
                  variants={containerVariants} initial="hidden" animate="show"
                  className="grid grid-cols-1 sm:grid-cols-2 gap-4"
                >
                  {trips.slice(0, 4).map(trip => (
                    <motion.div 
                      key={trip.TripID} variants={itemVariants}
                      onClick={() => {
                        setActiveTripId(trip.TripID);
                        onNavigate('view');
                      }}
                      className="group bg-glass border border-border rounded-3xl p-6 hover:shadow-xl hover:-translate-y-1 transition-all cursor-pointer backdrop-blur-xl relative overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-accent/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="flex justify-between items-start mb-4 relative z-10">
                        <div className="w-12 h-12 rounded-2xl bg-glass-hover flex items-center justify-center border border-border group-hover:scale-110 transition-transform">
                          <MapPin className="w-6 h-6 text-text-primary" />
                        </div>
                      </div>
                      <h3 className="text-lg font-bold text-text-primary mb-1 group-hover:text-accent transition-colors relative z-10">{trip.Name}</h3>
                      <p className="text-sm text-text-secondary flex items-center gap-1.5 mb-4 relative z-10">
                        <Calendar className="w-4 h-4 opacity-70" />
                        {new Date(trip.StartDate).toLocaleDateString()} - {new Date(trip.EndDate).toLocaleDateString()}
                      </p>
                      <div className="pt-4 border-t border-border relative z-10 flex items-center justify-between">
                        <div className="flex flex-col">
                          <span className="text-xs text-text-muted mb-1">Budget</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-text-primary">{currency}{trip.TotalBudget}</span>
                          </div>
                        </div>
                        <div className="w-10 h-10 rounded-full bg-glass-hover flex items-center justify-center group-hover:bg-text-primary group-hover:text-bg-main transition-colors border border-border">
                          <ArrowRight className="w-4 h-4" />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {trips.length === 0 && (
                    <div className="col-span-full bg-glass border border-border rounded-3xl p-8 text-center">
                      <p className="text-text-muted">You haven't planned any trips yet.</p>
                    </div>
                  )}
                </motion.div>
              )}
            </div>

            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-text-primary flex items-center gap-2 transition-colors">
                <MapPin className="w-5 h-5 text-accent" />
                Inspiration
              </h2>
              <motion.div variants={containerVariants} initial="hidden" animate="show" className="space-y-4">
                {RECOMMENDED_CITIES.map(city => (
                  <motion.div 
                    key={city.id} variants={itemVariants}
                    onClick={() => onNavigate('city')}
                    className="group relative h-32 rounded-3xl overflow-hidden cursor-pointer shadow-sm hover:shadow-lg transition-all"
                  >
                    <img src={city.image} alt={city.name} className="absolute inset-0 w-full h-full object-cover transition-transform duration-[2s] group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />
                    <div className="absolute bottom-4 left-5 flex flex-col">
                      <span className="text-white font-bold text-lg leading-tight tracking-tight">{city.name}</span>
                      <span className="text-white/70 text-sm font-medium">{city.country}</span>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
