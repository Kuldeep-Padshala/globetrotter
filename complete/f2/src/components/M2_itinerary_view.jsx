import React, { useState } from 'react';
import { Share, DollarSign, Edit3, MapPin, Clock, Calendar as CalendarIcon, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MOCK_TIMELINE = [];

export default function M2ItineraryView({ activeTripId, onEditMode, currency = '$' }) {
  const [viewMode, setViewMode] = useState('timeline');
  const [selectedDate, setSelectedDate] = useState(new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }));
  const [trip, setTrip] = useState({ Name: 'Your Trip', StartDate: new Date(), EndDate: new Date(), stops: [] });
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchTrip = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!activeTripId) { setLoading(false); return; }
        const res = await fetch(`http://localhost:5000/api/trips/${activeTripId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const data = await res.json();
          setTrip(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrip();
  }, [activeTripId]);

  const selectedDayData = null;

  return (
    <div className="px-8 transition-colors">
      <header className="max-w-4xl mx-auto mb-12 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-border pb-6 transition-colors">
        <div>
          <motion.h1 initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="text-3xl font-medium tracking-tight text-text-primary transition-colors">{trip.Name}</motion.h1>
          <motion.p 
            initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-sm text-text-muted mt-1.5 font-medium tracking-wide transition-colors"
          >
            {trip.stops ? trip.stops.length : 0} CITIES
          </motion.p>
        </div>
        
        <motion.div 
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="flex items-center gap-4"
        >
          <div className="flex bg-glass border border-border p-1 rounded-2xl backdrop-blur-md transition-colors">
            <button 
              onClick={() => setViewMode('timeline')}
              className={`relative px-5 py-2 text-sm rounded-xl transition-colors ${viewMode === 'timeline' ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'}`}
            >
              {viewMode === 'timeline' && <motion.div layoutId="view-toggle" className="absolute inset-0 bg-glass-hover rounded-xl shadow-sm" />}
              <span className="relative z-10">Timeline</span>
            </button>
            <button 
              onClick={() => setViewMode('calendar')}
              className={`relative px-5 py-2 text-sm rounded-xl transition-colors ${viewMode === 'calendar' ? 'text-text-primary' : 'text-text-muted hover:text-text-primary'}`}
            >
              {viewMode === 'calendar' && <motion.div layoutId="view-toggle" className="absolute inset-0 bg-glass-hover rounded-xl shadow-sm" />}
              <span className="relative z-10">Calendar</span>
            </button>
          </div>
          
          <div className="h-8 w-px bg-border mx-1 transition-colors"></div>
          
          <button className="p-2.5 text-text-muted hover:text-text-primary hover:bg-glass rounded-xl transition-colors">
            <Share className="w-4 h-4" />
          </button>
          <button className="p-2.5 text-text-muted hover:text-text-primary hover:bg-glass rounded-xl transition-colors">
            <DollarSign className="w-4 h-4" />
          </button>
          <button 
            onClick={onEditMode}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium text-sm hover:scale-105 active:scale-95 shadow-lg"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit</span>
          </button>
        </motion.div>
      </header>

      <main className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {viewMode === 'timeline' && (
            <motion.div 
              key="timeline"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5 }}
              className="relative pl-6 md:pl-10"
            >
              <motion.div 
                initial={{ height: 0 }} animate={{ height: '100%' }} transition={{ duration: 1.5, ease: "easeInOut" }}
                className="absolute top-0 left-[38.5px] md:left-[54.5px] w-[3px] rounded-full bg-gradient-to-b from-accent via-accent/40 to-transparent shadow-[0_0_12px_var(--accent)] opacity-80"
              ></motion.div>
              
              <div className="space-y-16">
                {MOCK_TIMELINE.map((day, idx) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.7, delay: idx * 0.1 }}
                    key={day.day_number} className="relative"
                  >
                    <div className="flex items-center gap-5 mb-8">
                      <div className="relative z-10 w-10 h-10 rounded-full bg-bg-card border border-border flex items-center justify-center -ml-5 shadow-lg backdrop-blur-md transition-colors">
                        <span className="text-text-primary text-sm font-medium transition-colors">{String(day.day_number).padStart(2, '0')}</span>
                      </div>
                      <div className="flex items-center justify-between flex-1 bg-glass border border-border rounded-2xl px-6 py-4 backdrop-blur-xl hover:bg-glass-hover transition-colors shadow-sm">
                        <div>
                          <h2 className="text-text-primary font-medium text-lg transition-colors">{day.date}</h2>
                          <div className="flex items-center gap-1.5 text-sm text-text-muted mt-1 transition-colors">
                            <MapPin className="w-3.5 h-3.5" />
                            <span>{day.city}</span>
                          </div>
                        </div>
                        <div className="bg-glass border border-border px-4 py-1.5 rounded-full text-sm font-mono text-text-primary shadow-inner transition-colors">
                          Total: {currency}{day.total_spend.toFixed(2)}
                        </div>
                      </div>
                    </div>

                    <div className="pl-10 space-y-5">
                      {day.activities.map((act, i) => (
                        <motion.div 
                          initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                          key={act.id} className="flex gap-5 group"
                        >
                          <div className="w-24 pt-1.5 shrink-0 text-right text-xs font-mono text-text-muted group-hover:text-text-primary transition-colors duration-300">
                            {act.time}
                          </div>
                          <div className="flex-1 bg-glass border border-border hover:border-border-hover rounded-2xl p-5 transition-all duration-300 hover:bg-glass-hover hover:shadow-lg hover:-translate-y-1 backdrop-blur-md">
                            <div className="flex justify-between items-start mb-3">
                              <h3 className="text-text-primary font-medium text-lg transition-colors">{act.name}</h3>
                              <span className="font-mono text-sm text-text-primary bg-glass border border-border px-2 py-1 rounded-md transition-colors">{currency}{act.cost.toFixed(2)}</span>
                            </div>
                            <div className="flex items-center gap-4">
                              <span className="text-[10px] uppercase tracking-wider bg-glass text-text-muted px-2.5 py-1 rounded-full border border-border transition-colors">
                                {act.category}
                              </span>
                              <span className="flex items-center gap-1.5 text-xs text-text-muted font-mono transition-colors">
                                <Clock className="w-3.5 h-3.5"/> {act.duration}m
                              </span>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                      {day.activities.length === 0 && (
                        <div className="pl-28 text-sm text-text-muted italic transition-colors">No activities scheduled.</div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {viewMode === 'calendar' && (
            <motion.div 
              key="calendar"
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.5 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8"
            >
              <div className="md:col-span-2 bg-glass border border-border rounded-3xl p-8 backdrop-blur-2xl shadow-lg transition-colors">
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-text-primary font-medium text-xl transition-colors">September 2026</h3>
                  <div className="flex gap-2">
                    <button className="p-2 hover:bg-glass-hover rounded-xl text-text-muted transition-colors"><ChevronRight className="w-5 h-5 rotate-180" /></button>
                    <button className="p-2 hover:bg-glass-hover rounded-xl text-text-muted transition-colors"><ChevronRight className="w-5 h-5" /></button>
                  </div>
                </div>
                <div className="grid grid-cols-7 gap-px bg-border rounded-2xl overflow-hidden border border-border transition-colors">
                  {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map(d => (
                    <div key={d} className="bg-bg-card p-4 text-center text-xs font-medium text-text-muted uppercase tracking-wider transition-colors">
                      {d}
                    </div>
                  ))}
                  {Array.from({ length: 30 }).map((_, i) => {
                    const day = i + 1;
                    const isTrip = day >= 10 && day <= 20;
                    const isSelected = selectedDate === `Sep ${day}, 2026`;
                    const hasActivities = MOCK_TIMELINE.some(d => d.date === `Sep ${day}, 2026`);
                    
                    return (
                      <div 
                        key={day} 
                        onClick={() => isTrip && setSelectedDate(`Sep ${day}, 2026`)}
                        className={`bg-bg-card p-4 min-h-[90px] transition-all duration-300 relative group
                          ${isTrip ? 'cursor-pointer hover:bg-glass-hover' : 'opacity-30'}
                          ${isSelected ? 'bg-glass-hover' : ''}
                        `}
                      >
                        {isSelected && <motion.div layoutId="calendar-select" className="absolute inset-0 ring-1 ring-inset ring-accent shadow-sm" />}
                        <span className={`relative z-10 text-sm font-medium transition-colors ${isTrip ? (isSelected ? 'text-accent' : 'text-text-primary') : 'text-text-muted'}`}>{day}</span>
                        {isTrip && (
                          <motion.div 
                            initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.2 + (i * 0.01) }}
                            className={`mt-3 w-full h-1.5 rounded-full ${isSelected ? 'bg-accent shadow-[0_0_8px_var(--accent)]' : (hasActivities ? 'bg-accent/50' : 'bg-accent/20')}`}
                          ></motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="md:col-span-1">
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={selectedDate}
                    initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    className="bg-glass border border-border rounded-3xl p-6 backdrop-blur-3xl sticky top-32 shadow-lg transition-colors"
                  >
                    <h3 className="text-text-primary font-medium mb-6 flex items-center gap-2 text-lg transition-colors">
                      <CalendarIcon className="w-5 h-5 text-accent" />
                      {selectedDate}
                    </h3>
                    
                    {selectedDayData ? (
                      <div className="space-y-4">
                        {selectedDayData.activities.map((act, i) => (
                          <motion.div 
                            key={act.id}
                            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                            className="bg-bg-card border border-border rounded-2xl p-5 hover:bg-glass-hover transition-colors duration-300"
                          >
                            <h4 className="text-sm font-medium text-text-primary mb-2 transition-colors">{act.name}</h4>
                            <div className="flex items-center justify-between text-xs text-text-muted transition-colors">
                              <span>{act.time}</span>
                              <span className="font-mono text-text-primary bg-glass border border-border px-2 py-1 rounded transition-colors">{currency}{act.cost.toFixed(2)}</span>
                            </div>
                          </motion.div>
                        ))}
                        {selectedDayData.activities.length === 0 && (
                          <p className="text-text-muted text-sm italic">No activities planned.</p>
                        )}
                      </div>
                    ) : (
                      <p className="text-text-muted text-sm italic">No itinerary details for this date.</p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );

}