import React, { useState } from 'react';
import { Calendar, MapPin, ChevronUp, ChevronDown, Trash2, Plus, Clock, Save, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MOCK_CITIES = [
  { city_id: 'c1', name: 'Paris', country: 'France' },
  { city_id: 'c2', name: 'Kyoto', country: 'Japan' },
  { city_id: 'c3', name: 'Cape Town', country: 'South Africa' },
  { city_id: 'c4', name: 'New York City', country: 'USA' },
  { city_id: 'c5', name: 'Barcelona', country: 'Spain' },
  { city_id: 'c6', name: 'Bali', country: 'Indonesia' },
  { city_id: 'c7', name: 'Rio de Janeiro', country: 'Brazil' },
  { city_id: 'c8', name: 'Prague', country: 'Czechia' },
];

const INITIAL_STOPS = [];

export default function M2ItineraryBuilder({ activeTripId, onNavigate, currency = '$' }) {
  const [stops, setStops] = useState(INITIAL_STOPS);
  const [trip, setTrip] = useState({ Name: 'Your Trip' });

  React.useEffect(() => {
    const fetchTrip = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!activeTripId) return;
        const res = await fetch(`http://localhost:5000/api/trips/${activeTripId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setTrip(data);
          if (data.stops) {
            setStops(data.stops.map(s => ({
              stop_id: s.StopID,
              trip_id: s.TripID,
              city_id: s.CityID || s.CityName.toLowerCase().replace(/\s+/g, '_'),
              city_name: s.CityName,
              country: s.Country,
              stop_order: s.OrderIndex,
              arrival_date: s.ArrivalDate ? s.ArrivalDate.split('T')[0] : '',
              departure_date: s.DepartureDate ? s.DepartureDate.split('T')[0] : '',
              notes: s.Notes,
              activities: [] // We can ignore activities in builder for now or fetch them later if needed
            })));
          }
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchTrip();
  }, [activeTripId]);
  
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newStop, setNewStop] = useState({ city_id: '', arrival_date: '', departure_date: '', notes: '' });

  const [activeStopIdForActivity, setActiveStopIdForActivity] = useState(null);
  const [newActivity, setNewActivity] = useState({ name: '', category: 'Sightseeing', duration_mins: '', cost: '' });

  const handleMoveUp = (index) => {
    if (index === 0) return;
    const newStops = [...stops];
    [newStops[index - 1], newStops[index]] = [newStops[index], newStops[index - 1]];
    setStops(newStops.map((stop, i) => ({ ...stop, stop_order: i + 1 })));
  };

  const handleMoveDown = (index) => {
    if (index === stops.length - 1) return;
    const newStops = [...stops];
    [newStops[index + 1], newStops[index]] = [newStops[index], newStops[index + 1]];
    setStops(newStops.map((stop, i) => ({ ...stop, stop_order: i + 1 })));
  };

  const handleDelete = (id) => {
    const newStops = stops.filter(s => s.stop_id !== id).map((stop, i) => ({ ...stop, stop_order: i + 1 }));
    setStops(newStops);
  };

  const handleAddStop = async () => {
    if (!newStop.city_id || !newStop.arrival_date || !newStop.departure_date) return;
    if (!activeTripId) {
      alert('Please select a trip from the Dashboard first.');
      return;
    }
    
    const city = MOCK_CITIES.find(c => c.city_id === newStop.city_id);
    
    try {
      const token = localStorage.getItem('token');
      const payload = {
        cityId: city.city_id,
        cityName: city.name,
        country: city.country,
        arrivalDate: newStop.arrival_date,
        departureDate: newStop.departure_date,
        notes: newStop.notes || ''
      };
      
      const res = await fetch(`http://localhost:5000/api/itinerary/trips/${activeTripId}/stops`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        const data = await res.json();
        const stop = {
          stop_id: data.stopId,
          trip_id: activeTripId,
          city_id: city.city_id,
          city_name: city.name,
          country: city.country,
          stop_order: stops.length + 1,
          arrival_date: newStop.arrival_date,
          departure_date: newStop.departure_date,
          notes: newStop.notes,
          activities: []
        };
        
        setStops([...stops, stop]);
        setIsAddModalOpen(false);
        setNewStop({ city_id: '', arrival_date: '', departure_date: '', notes: '' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddActivitySubmit = async () => {
    if (!newActivity.name || !activeStopIdForActivity) return;
    
    try {
      const token = localStorage.getItem('token');
      const payload = {
        activityName: newActivity.name,
        category: newActivity.category,
        estimatedCost: Number(newActivity.cost) || 0,
        durationMins: Number(newActivity.duration_mins) || 60
      };
      
      const res = await fetch(`http://localhost:5000/api/itinerary/stops/${activeStopIdForActivity}/activities`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      
      if (res.ok) {
        const data = await res.json();
        const updatedStops = stops.map(stop => {
          if (stop.stop_id === activeStopIdForActivity) {
            return {
              ...stop,
              activities: [...stop.activities, {
                id: data.activityId,
                name: newActivity.name,
                category: newActivity.category,
                cost: Number(newActivity.cost) || 0,
                duration_mins: Number(newActivity.duration_mins) || 60
              }]
            };
          }
          return stop;
        });
        
        setStops(updatedStops);
        setActiveStopIdForActivity(null);
        setNewActivity({ name: '', category: 'Sightseeing', duration_mins: '', cost: '' });
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="px-8">
      {/* Header */}
      <header className="max-w-5xl mx-auto mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-border pb-6 transition-colors">
        <div>
          <motion.h1 
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            className="text-3xl font-medium tracking-tight text-text-primary mb-2 transition-colors"
          >
            {trip.Name}
          </motion.h1>
          <motion.div 
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
            className="flex items-center gap-4 text-sm text-text-muted transition-colors"
          >
            <div className="flex items-center gap-1.5 bg-glass border border-border px-3 py-1.5 rounded-full backdrop-blur-md">
              <Calendar className="w-4 h-4" />
              <span>Sep 10 - Sep 20, 2026</span>
            </div>
            <div className="flex items-center gap-1.5 bg-glass border border-border px-3 py-1.5 rounded-full backdrop-blur-md">
              <MapPin className="w-4 h-4" />
              <span>{stops.length} Stops</span>
            </div>
          </motion.div>
        </div>
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.4 }}
          className="flex gap-3"
        >
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-glass text-text-primary hover:bg-glass-hover border border-border transition-all backdrop-blur-md hover:scale-105 active:scale-95"
          >
            <Plus className="w-4 h-4" />
            <span>Add Stop</span>
          </button>
          <button 
            onClick={() => onNavigate('view')}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-80 shadow-sm transition-all font-medium hover:scale-105 active:scale-95"
          >
            <Save className="w-4 h-4" />
            <span>Save Itinerary</span>
          </button>
        </motion.div>
      </header>

      {/* Stop Cards */}
      <main className="max-w-5xl mx-auto space-y-6">
        <AnimatePresence>
          {stops.map((stop, index) => (
            <motion.div 
              key={stop.stop_id} 
              layout
              initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, scale: 0.95, filter: 'blur(10px)' }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className="bg-glass border border-border rounded-2xl p-6 hover:border-border-hover hover:bg-glass-hover transition-all relative group backdrop-blur-xl shadow-lg"
            >
              
              <div className="flex flex-col md:flex-row justify-between gap-6">
                <div className="flex gap-6 w-full">
                  {/* Order Indicator */}
                  <div className="flex flex-col items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => handleMoveUp(index)} className="p-1 hover:bg-glass-hover rounded-lg text-text-muted hover:text-text-primary transition-colors" disabled={index === 0}>
                      <ChevronUp className="w-5 h-5" />
                    </button>
                    <span className="font-mono text-xs text-text-muted">
                      {String(stop.stop_order).padStart(2, '0')}
                    </span>
                    <button onClick={() => handleMoveDown(index)} className="p-1 hover:bg-glass-hover rounded-lg text-text-muted hover:text-text-primary transition-colors" disabled={index === stops.length - 1}>
                      <ChevronDown className="w-5 h-5" />
                    </button>
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-2xl font-medium tracking-tight text-text-primary transition-colors">{stop.city_name}</h2>
                      <span className="text-text-muted bg-glass px-2.5 py-1 rounded-full text-xs uppercase tracking-wider border border-border transition-colors">{stop.country}</span>
                    </div>
                    <div className="flex items-center gap-4 text-sm mb-4">
                      <div className="flex items-center gap-1.5 text-text-muted transition-colors">
                        <Calendar className="w-4 h-4" />
                        <span>{stop.arrival_date} &rarr; {stop.departure_date}</span>
                      </div>
                    </div>
                    {stop.notes && (
                      <p className="text-sm text-text-muted mb-6 max-w-xl leading-relaxed transition-colors">
                        {stop.notes}
                      </p>
                    )}

                    {/* Activities List */}
                    <div className="space-y-3">
                      <h3 className="text-sm font-medium text-text-primary mb-3 transition-colors">Scheduled Activities</h3>
                      {stop.activities.map(act => (
                        <div key={act.id} className="flex items-center justify-between bg-glass border border-border rounded-xl p-3 hover:bg-glass-hover transition-colors">
                          <div className="flex items-center gap-3">
                            <span className="w-2 h-2 rounded-full bg-accent shadow-sm"></span>
                            <span className="text-text-primary text-sm transition-colors">{act.name}</span>
                            <span className="text-[10px] uppercase tracking-wider bg-glass text-text-muted px-2 py-0.5 rounded-full border border-border">{act.category}</span>
                          </div>
                          <div className="flex items-center gap-4 font-mono text-xs">
                            <span className="flex items-center gap-1 text-text-muted transition-colors"><Clock className="w-3 h-3"/> {act.duration_mins}m</span>
                            <span className="text-text-primary transition-colors">{currency}{act.cost.toFixed(2)}</span>
                          </div>
                        </div>
                      ))}
                      
                      <button 
                        onClick={() => setActiveStopIdForActivity(stop.stop_id)}
                        className="mt-2 text-sm text-accent hover:opacity-80 transition-colors flex items-center gap-1 group/btn"
                      >
                        <Plus className="w-3 h-3 group-hover/btn:rotate-90 transition-transform" /> Add Activity
                      </button>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex md:flex-col justify-end gap-2 shrink-0">
                  <button 
                    onClick={() => handleDelete(stop.stop_id)}
                    className="p-2.5 text-red-500 bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 rounded-xl transition-all"
                    title="Delete Stop"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {stops.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-20 border border-dashed border-border rounded-2xl bg-glass backdrop-blur-md transition-colors"
          >
            <p className="text-text-muted transition-colors">No stops added yet. Start planning your journey.</p>
          </motion.div>
        )}
      </main>

      {/* Add Stop Modal */}
      <AnimatePresence>
        {isAddModalOpen && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-bg-card border border-border rounded-3xl w-full max-w-md p-8 shadow-2xl backdrop-blur-2xl transition-colors"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-medium text-text-primary transition-colors">Add New Stop</h3>
                <button onClick={() => setIsAddModalOpen(false)} className="p-2 bg-glass rounded-full text-text-muted hover:text-text-primary hover:bg-glass-hover transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Destination</label>
                  <select 
                    className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors appearance-none"
                    value={newStop.city_id}
                    onChange={(e) => setNewStop({...newStop, city_id: e.target.value})}
                  >
                    <option value="" disabled className="bg-bg-card">Select a city...</option>
                    {MOCK_CITIES.map(c => (
                      <option key={c.city_id} value={c.city_id} className="bg-bg-card">{c.name}, {c.country}</option>
                    ))}
                  </select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Arrival</label>
                    <input 
                      type="date"
                      className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors"
                      value={newStop.arrival_date}
                      onChange={(e) => setNewStop({...newStop, arrival_date: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Departure</label>
                    <input 
                      type="date"
                      className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors"
                      value={newStop.departure_date}
                      onChange={(e) => setNewStop({...newStop, departure_date: e.target.value})}
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Notes</label>
                  <textarea 
                    className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors resize-none h-24"
                    placeholder="Where to stay, things to keep in mind..."
                    value={newStop.notes}
                    onChange={(e) => setNewStop({...newStop, notes: e.target.value})}
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button 
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl bg-glass text-text-primary hover:bg-glass-hover transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddStop}
                  disabled={!newStop.city_id || !newStop.arrival_date || !newStop.departure_date}
                  className="px-5 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  Add to Itinerary
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Activity Modal */}
      <AnimatePresence>
        {activeStopIdForActivity && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xl"
          >
            <motion.div 
              initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="bg-bg-card border border-border rounded-3xl w-full max-w-md p-8 shadow-2xl backdrop-blur-2xl transition-colors"
            >
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-xl font-medium text-text-primary transition-colors">Add Custom Activity</h3>
                <button onClick={() => setActiveStopIdForActivity(null)} className="p-2 bg-glass rounded-full text-text-muted hover:text-text-primary hover:bg-glass-hover transition-colors">
                  <X className="w-4 h-4" />
                </button>
              </div>
              
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Activity Name</label>
                  <input 
                    type="text"
                    className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors"
                    placeholder="e.g. Visit local market"
                    value={newActivity.name}
                    onChange={(e) => setNewActivity({...newActivity, name: e.target.value})}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Category</label>
                    <select 
                      className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors appearance-none"
                      value={newActivity.category}
                      onChange={(e) => setNewActivity({...newActivity, category: e.target.value})}
                    >
                      {['Sightseeing', 'Food & Dining', 'Adventure', 'Culture', 'Leisure'].map(c => (
                        <option key={c} value={c} className="bg-bg-card">{c}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Est. Cost ({currency})</label>
                    <input 
                      type="number"
                      className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors font-mono"
                      placeholder="0.00"
                      value={newActivity.cost}
                      onChange={(e) => setNewActivity({...newActivity, cost: e.target.value})}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Duration (mins)</label>
                  <input 
                    type="number"
                    className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors font-mono"
                    placeholder="120"
                    value={newActivity.duration_mins}
                    onChange={(e) => setNewActivity({...newActivity, duration_mins: e.target.value})}
                  />
                </div>
              </div>

              <div className="mt-8 flex justify-end gap-3">
                <button 
                  onClick={() => setActiveStopIdForActivity(null)}
                  className="px-5 py-2.5 rounded-xl bg-glass text-text-primary hover:bg-glass-hover transition-all"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleAddActivitySubmit}
                  disabled={!newActivity.name}
                  className="px-5 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                >
                  Add Activity
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
