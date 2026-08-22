import React, { useState } from 'react';
import { Search, MapPin, Clock, DollarSign, Plus, Check, Filter, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const CATEGORIES = ['All', 'Sightseeing', 'Food & Dining', 'Adventure', 'Culture', 'Leisure'];

const INITIAL_ACTIVITIES = [
  { activity_id: 'a1', city_id: 'c1', city_name: 'Paris', name: 'Louvre Museum Access', category: 'Culture', duration_mins: 180, cost: 20.00, description: 'Skip-the-line access to the world\'s largest art museum, home to the Mona Lisa.', image: 'https://images.unsplash.com/photo-1597923896141-b440ece63e42?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a2', city_id: 'c1', city_name: 'Paris', name: 'Seine Dinner Cruise', category: 'Food & Dining', duration_mins: 150, cost: 120.00, description: 'Enjoy a 3-course gourmet dinner while cruising past illuminated Parisian landmarks.', image: 'https://images.unsplash.com/photo-1549140608-251f21223e75?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a3', city_id: 'c2', city_name: 'Kyoto', name: 'Traditional Tea Ceremony', category: 'Culture', duration_mins: 90, cost: 45.00, description: 'Authentic matcha tea ceremony in a historic wooden machiya house.', image: 'https://images.unsplash.com/photo-1528164344705-47542687000d?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a4', city_id: 'c3', city_name: 'Cape Town', name: 'Table Mountain Cable Car', category: 'Sightseeing', duration_mins: 120, cost: 25.00, description: 'Ride to the top of the iconic flat-topped mountain for panoramic city views.', image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a5', city_id: 'c4', city_name: 'New York City', name: 'Helicopter Night Flight', category: 'Adventure', duration_mins: 30, cost: 250.00, description: 'See the glittering Manhattan skyline and Statue of Liberty from above.', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a6', city_id: 'c5', city_name: 'Barcelona', name: 'Sagrada Familia Tour', category: 'Sightseeing', duration_mins: 120, cost: 35.00, description: 'Guided tour of Gaudi\'s unfinished masterpiece with tower access.', image: 'https://images.unsplash.com/photo-1583422409516-1500d05a0fc1?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a7', city_id: 'c6', city_name: 'Bali', name: 'Ubud Rice Terrace Trek', category: 'Adventure', duration_mins: 240, cost: 15.00, description: 'Guided morning hike through the lush Tegalalang rice terraces.', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a8', city_id: 'c7', city_name: 'Rio', name: 'Samba Dance Class', category: 'Leisure', duration_mins: 60, cost: 30.00, description: 'Learn the basic steps of Brazil\'s most famous dance in a local studio.', image: 'https://images.unsplash.com/photo-1516930062725-7835154378f4?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a9', city_id: 'c1', city_name: 'Paris', name: 'Eiffel Tower Summit', category: 'Sightseeing', duration_mins: 120, cost: 32.00, description: 'Elevator access to the very top of the Eiffel Tower.', image: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a10', city_id: 'c2', city_name: 'Kyoto', name: 'Fushimi Inari Shrine Walk', category: 'Sightseeing', duration_mins: 180, cost: 0.00, description: 'Hike through thousands of vermilion torii gates up the sacred mountain.', image: 'https://images.unsplash.com/photo-1478269784347-2b7e9233eb4c?auto=format&fit=crop&w=800&q=80' },
  { activity_id: 'a11', city_id: 'c4', city_name: 'New York City', name: 'Broadway Show', category: 'Culture', duration_mins: 150, cost: 150.00, description: 'Premium seating for a top-rated musical in Times Square.', image: 'https://images.unsplash.com/photo-1583921319089-a2e6f4949ef9?auto=format&fit=crop&w=800&q=80' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export default function M2ActivitySearch({ onAddActivity, currency = '$' }) {
  const [activities, setActivities] = useState(INITIAL_ACTIVITIES);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [maxBudget, setMaxBudget] = useState(300);
  const [maxDuration, setMaxDuration] = useState(300);
  
  const [addedActivities, setAddedActivities] = useState(new Set(['a1', 'a6'])); 
  const [isCustomModalOpen, setIsCustomModalOpen] = useState(false);
  const [customActivity, setCustomActivity] = useState({ title: '', category: 'Sightseeing', cost: '', duration: '', city: '' });

  const toggleAdd = (id) => {
    const newAdded = new Set(addedActivities);
    if (newAdded.has(id)) {
      newAdded.delete(id);
    } else {
      newAdded.add(id);
      onAddActivity?.(id);
    }
    setAddedActivities(newAdded);
  };

  const handleCreateCustomActivity = () => {
    if (!customActivity.title || !customActivity.city) return;
    
    const newAct = {
      activity_id: `custom_${Date.now()}`,
      city_id: `c_${customActivity.city.toLowerCase()}`,
      city_name: customActivity.city,
      name: customActivity.title,
      category: customActivity.category,
      duration_mins: Number(customActivity.duration) || 60,
      cost: Number(customActivity.cost) || 0,
      description: 'Custom added activity.',
      image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?auto=format&fit=crop&w=800&q=80' // default travel image
    };
    
    setActivities([newAct, ...activities]);
    
    const newAdded = new Set(addedActivities);
    newAdded.add(newAct.activity_id);
    setAddedActivities(newAdded);
    onAddActivity?.(newAct.activity_id);
    
    setIsCustomModalOpen(false);
    setCustomActivity({ title: '', category: 'Sightseeing', cost: '', duration: '', city: '' });
  };

  const filteredActivities = activities.filter(a => {
    const matchesSearch = a.name.toLowerCase().includes(searchTerm.toLowerCase()) || a.city_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = activeCategory === 'All' || a.category === activeCategory;
    const matchesBudget = a.cost <= maxBudget;
    const matchesDuration = a.duration_mins <= maxDuration;
    return matchesSearch && matchesCat && matchesBudget && matchesDuration;
  });

  return (
    <div className="px-8 transition-colors">
      <div className="max-w-6xl mx-auto">
        
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <motion.h1 
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}
              className="text-4xl font-medium tracking-tight text-text-primary mb-2 transition-colors"
            >
              Experiences & Activities
            </motion.h1>
            <motion.p 
              initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
              className="text-text-muted text-lg transition-colors"
            >
              Find and book unforgettable moments for your itinerary.
            </motion.p>
          </div>
          <motion.button 
            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
            onClick={() => setIsCustomModalOpen(true)}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-glass text-text-primary hover:bg-glass-hover border border-border transition-all whitespace-nowrap backdrop-blur-md hover:scale-105 active:scale-95 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Custom</span>
          </motion.button>
        </header>

        {/* Filter Toolbar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
          className="bg-glass border border-border rounded-3xl p-6 mb-10 flex flex-col lg:flex-row gap-8 items-start lg:items-center backdrop-blur-3xl shadow-lg transition-colors"
        >
          
          <div className="relative flex-1 w-full group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
            <input 
              type="text" 
              placeholder="Search experiences, sights, dining..." 
              className="w-full bg-bg-card border border-border rounded-2xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex-1 w-full flex flex-col gap-2">
            <div className="flex justify-between text-xs text-text-muted uppercase tracking-wider font-medium transition-colors">
              <span>Max Budget</span>
              <span className="font-mono text-accent">{currency}{maxBudget}</span>
            </div>
            <input 
              type="range" 
              min="0" max="500" step="10"
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              className="w-full h-2 bg-border rounded-full appearance-none outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-md cursor-pointer transition-colors"
            />
          </div>

          <div className="flex-1 w-full flex flex-col gap-2">
            <div className="flex justify-between text-xs text-text-muted uppercase tracking-wider font-medium transition-colors">
              <span>Max Duration</span>
              <span className="font-mono text-accent">{maxDuration}m</span>
            </div>
            <input 
              type="range" 
              min="30" max="480" step="30"
              value={maxDuration}
              onChange={(e) => setMaxDuration(Number(e.target.value))}
              className="w-full h-2 bg-border rounded-full appearance-none outline-none [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-accent [&::-webkit-slider-thumb]:shadow-md cursor-pointer transition-colors"
            />
          </div>
        </motion.div>

        {/* Category Tabs */}
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="flex gap-2 overflow-x-auto hide-scrollbar mb-10 pb-3 border-b border-border transition-colors"
        >
          {CATEGORIES.map(cat => (
            <button 
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`relative px-5 py-2.5 text-sm whitespace-nowrap transition-all duration-300 rounded-xl
                ${activeCategory === cat 
                  ? 'text-text-primary font-medium bg-glass-hover' 
                  : 'text-text-muted hover:text-text-primary hover:bg-glass'
                }
              `}
            >
              {activeCategory === cat && <motion.div layoutId="cat-tab" className="absolute bottom-[-13px] left-1/2 -translate-x-1/2 w-1/2 h-0.5 bg-accent shadow-sm" />}
              {cat}
            </button>
          ))}
        </motion.div>

        {/* Activity Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredActivities.map(act => {
              const isAdded = addedActivities.has(act.activity_id);
              return (
                <motion.div 
                  key={act.activity_id} 
                  layout
                  variants={itemVariants}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="bg-glass border border-border rounded-3xl overflow-hidden hover:border-border-hover transition-all duration-500 flex flex-col h-full group backdrop-blur-xl hover:shadow-xl hover:-translate-y-1 relative"
                >
                  
                  {/* Activity Image added here based on PDF requirements */}
                  <div className="h-48 w-full relative overflow-hidden bg-bg-card border-b border-border/50">
                    <div 
                      className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-700" 
                      style={{ backgroundImage: `url(${act.image})` }}
                    ></div>
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-500"></div>
                    
                    <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-2 border border-white/10 shadow-lg">
                      <span className="font-mono text-sm text-white font-medium">
                        {currency}{act.cost.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="p-6 flex flex-col flex-1">
                    <div className="flex justify-between items-start mb-3">
                      <span className="text-[10px] uppercase tracking-wider bg-bg-card text-text-muted px-3 py-1.5 rounded-full border border-border shadow-sm transition-colors">
                        {act.category}
                      </span>
                    </div>
                    
                    <h3 className="text-xl font-medium text-text-primary mb-2 group-hover:text-accent transition-colors">{act.name}</h3>
                    
                    <div className="flex items-center gap-4 text-xs text-text-muted mb-4 transition-colors">
                      <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" /> {act.city_name}</span>
                      <span className="flex items-center gap-1.5 font-mono"><Clock className="w-3.5 h-3.5" /> {act.duration_mins}m</span>
                    </div>
                    
                    <p className="text-sm text-text-muted mb-8 line-clamp-3 flex-1 leading-relaxed group-hover:text-text-secondary transition-colors">
                      {act.description}
                    </p>
                    
                    <button 
                      onClick={() => toggleAdd(act.activity_id)}
                      className={`w-full py-3 rounded-xl transition-all font-medium flex items-center justify-center gap-2 text-sm border duration-300 shadow-sm
                        ${isAdded 
                          ? 'bg-glass-hover text-text-primary border-border hover:bg-red-500/10 hover:text-red-500 hover:border-red-500/30 group/btn backdrop-blur-md' 
                          : 'bg-text-primary text-bg-main border-transparent hover:opacity-90 hover:scale-105 active:scale-95'
                        }
                      `}
                    >
                      {isAdded ? (
                        <>
                          <Check className="w-4 h-4 group-hover/btn:hidden" />
                          <X className="w-4 h-4 hidden group-hover/btn:block" />
                          <span className="group-hover/btn:hidden">Added to Itinerary</span>
                          <span className="hidden group-hover/btn:inline">Remove</span>
                        </>
                      ) : (
                        <>
                          <Plus className="w-4 h-4" /> Add to Itinerary
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>

        {filteredActivities.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-24 border border-dashed border-border rounded-3xl bg-glass backdrop-blur-xl mt-8 transition-colors"
          >
            <Filter className="w-10 h-10 text-text-muted mx-auto mb-5 opacity-50" />
            <h3 className="text-text-primary text-xl font-medium mb-2 transition-colors">No activities match</h3>
            <p className="text-text-muted transition-colors">Try expanding your filters or search terms.</p>
          </motion.div>
        )}

        {/* Custom Activity Modal */}
        <AnimatePresence>
          {isCustomModalOpen && (
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-2xl"
            >
              <motion.div 
                initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }}
                transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                className="bg-bg-card border border-border rounded-3xl w-full max-w-md p-8 shadow-2xl backdrop-blur-3xl transition-colors"
              >
                <div className="flex justify-between items-center mb-8">
                  <h3 className="text-xl font-medium text-text-primary transition-colors">Add Custom Activity</h3>
                  <button onClick={() => setIsCustomModalOpen(false)} className="p-2 bg-glass rounded-full text-text-muted hover:text-text-primary hover:bg-glass-hover transition-colors">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                
                <div className="space-y-5">
                  <div>
                    <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Title</label>
                    <input 
                      type="text"
                      className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors shadow-inner"
                      placeholder="e.g. Dinner at L'Amour"
                      value={customActivity.title}
                      onChange={(e) => setCustomActivity({...customActivity, title: e.target.value})}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Category</label>
                      <select 
                        className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors appearance-none shadow-inner"
                        value={customActivity.category}
                        onChange={(e) => setCustomActivity({...customActivity, category: e.target.value})}
                      >
                        {CATEGORIES.filter(c => c !== 'All').map(c => (
                          <option key={c} value={c} className="bg-bg-card">{c}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">City</label>
                      <input 
                        type="text"
                        className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors shadow-inner"
                        placeholder="e.g. Paris"
                        value={customActivity.city}
                        onChange={(e) => setCustomActivity({...customActivity, city: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Est. Cost ({currency})</label>
                      <input 
                        type="number"
                        className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors font-mono shadow-inner"
                        placeholder="0.00"
                        value={customActivity.cost}
                        onChange={(e) => setCustomActivity({...customActivity, cost: e.target.value})}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-text-muted mb-2 uppercase tracking-wider transition-colors">Duration (mins)</label>
                      <input 
                        type="number"
                        className="w-full bg-glass border border-border rounded-xl px-4 py-3 text-text-primary focus:outline-none focus:border-accent transition-colors font-mono shadow-inner"
                        placeholder="120"
                        value={customActivity.duration}
                        onChange={(e) => setCustomActivity({...customActivity, duration: e.target.value})}
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-8 flex justify-end gap-3">
                  <button 
                    onClick={() => setIsCustomModalOpen(false)}
                    className="px-5 py-2.5 rounded-xl bg-glass text-text-primary hover:bg-glass-hover transition-all"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={handleCreateCustomActivity}
                    disabled={!customActivity.title || !customActivity.city}
                    className="px-5 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                  >
                    Create & Add
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
