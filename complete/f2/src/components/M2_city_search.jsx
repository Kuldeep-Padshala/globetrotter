import React, { useState } from 'react';
import { Search, Map, Star, DollarSign, Plus, ArrowRight, Filter } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const MOCK_CITIES = [
  { city_id: 'c1', name: 'Paris', country: 'France', region: 'Europe', cost_index: '$$$', popularity: 4.9, description: 'The City of Light, famous for its cafe culture, Eiffel Tower, and the Louvre.', image: 'https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=800&q=80' },
  { city_id: 'c2', name: 'Kyoto', country: 'Japan', region: 'Asia', cost_index: '$$', popularity: 4.8, description: 'Ancient temples, traditional wooden houses, and beautiful geisha districts.', image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=800&q=80' },
  { city_id: 'c3', name: 'Cape Town', country: 'South Africa', region: 'Africa', cost_index: '$$', popularity: 4.7, description: 'Stunning landscapes, beaches, and the iconic Table Mountain.', image: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?auto=format&fit=crop&w=800&q=80' },
  { city_id: 'c4', name: 'New York City', country: 'USA', region: 'Americas', cost_index: '$$$', popularity: 4.9, description: 'The city that never sleeps, with endless entertainment and dining options.', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=800&q=80' },
  { city_id: 'c5', name: 'Barcelona', country: 'Spain', region: 'Europe', cost_index: '$$', popularity: 4.7, description: 'Gaudi architecture, vibrant street life, and Mediterranean beaches.', image: 'https://images.unsplash.com/photo-1539037116277-4db20889f2d4?auto=format&fit=crop&w=800&q=80' },
  { city_id: 'c6', name: 'Bali', country: 'Indonesia', region: 'Asia', cost_index: '$', popularity: 4.8, description: 'Lush terraces, iconic temples, and surf-friendly beaches.', image: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=800&q=80' },
  { city_id: 'c7', name: 'Rio de Janeiro', country: 'Brazil', region: 'Americas', cost_index: '$$', popularity: 4.6, description: 'Carnival, Christ the Redeemer, and beautiful Copacabana beach.', image: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?auto=format&fit=crop&w=800&q=80' },
  { city_id: 'c8', name: 'Prague', country: 'Czechia', region: 'Europe', cost_index: '$', popularity: 4.5, description: 'Nicknamed "the City of a Hundred Spires," known for its Old Town Square.', image: 'https://images.unsplash.com/photo-1519677100203-a0e668c92439?auto=format&fit=crop&w=800&q=80' },
];

const REGIONS = ['All', 'Europe', 'Asia', 'Americas', 'Africa'];

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  show: { opacity: 1, y: 0, scale: 1, transition: { type: 'spring', stiffness: 300, damping: 24 } }
};

export default function M2CitySearch({ onSelectCity, onExploreActivities, currency }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeRegion, setActiveRegion] = useState('All');
  const [costFilter, setCostFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('Popularity');

  const filteredCities = MOCK_CITIES.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase()) || c.country.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRegion = activeRegion === 'All' || c.region === activeRegion;
    const matchesCost = costFilter === 'All' || c.cost_index === costFilter;
    return matchesSearch && matchesRegion && matchesCost;
  }).sort((a, b) => {
    if (sortOrder === 'Popularity') return b.popularity - a.popularity;
    if (sortOrder === 'Name') return a.name.localeCompare(b.name);
    return 0;
  });

  return (
    <div className="px-8 transition-colors">
      <div className="max-w-7xl mx-auto">
        <header className="mb-12 text-center max-w-2xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
            className="text-4xl font-medium tracking-tight text-text-primary mb-4 drop-shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-colors"
          >
            Discover Destinations
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
            className="text-text-muted text-lg transition-colors"
          >
            Search through our curated list of global cities to add to your itinerary.
          </motion.p>
        </header>

        {/* Search & Filter Bar */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
          className="bg-glass border border-border rounded-3xl p-5 mb-12 sticky top-24 z-20 backdrop-blur-3xl shadow-lg transition-colors"
        >
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-text-muted group-focus-within:text-text-primary transition-colors" />
              <input 
                type="text" 
                placeholder="Search global destinations..." 
                className="w-full bg-bg-card border border-border rounded-2xl pl-12 pr-4 py-3.5 text-text-primary focus:outline-none focus:border-accent focus:bg-glass transition-all shadow-inner"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex gap-3 overflow-x-auto pb-2 md:pb-0 hide-scrollbar">
              <select 
                className="bg-bg-card border border-border rounded-2xl px-5 py-3.5 text-text-primary focus:outline-none focus:border-accent cursor-pointer appearance-none min-w-[130px] transition-all"
                value={costFilter}
                onChange={(e) => setCostFilter(e.target.value)}
              >
                <option value="All" className="bg-bg-card">Any Cost</option>
                <option value="$" className="bg-bg-card">Budget ({currency})</option>
                <option value="$$" className="bg-bg-card">Moderate ({currency}{currency})</option>
                <option value="$$$" className="bg-bg-card">Luxury ({currency}{currency}{currency})</option>
              </select>

              <select 
                className="bg-bg-card border border-border rounded-2xl px-5 py-3.5 text-text-primary focus:outline-none focus:border-accent cursor-pointer appearance-none min-w-[160px] transition-all"
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="Popularity" className="bg-bg-card">Sort: Popularity</option>
                <option value="Name" className="bg-bg-card">Sort: Name (A-Z)</option>
              </select>
            </div>
          </div>
          
          <div className="mt-5 pt-5 border-t border-border flex gap-3 overflow-x-auto hide-scrollbar transition-colors">
            {REGIONS.map(region => (
              <button 
                key={region}
                onClick={() => setActiveRegion(region)}
                className={`px-5 py-2 rounded-full text-sm whitespace-nowrap transition-all duration-300 border
                  ${activeRegion === region 
                    ? 'bg-text-primary text-bg-main border-transparent font-medium shadow-md' 
                    : 'bg-glass text-text-muted border-border hover:bg-glass-hover hover:text-text-primary'
                  }
                `}
              >
                {region}
              </button>
            ))}
          </div>
        </motion.div>

        {/* City Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          <AnimatePresence mode="popLayout">
            {filteredCities.map(city => (
              <motion.div 
                key={city.city_id} 
                layout
                variants={itemVariants}
                exit={{ opacity: 0, scale: 0.9 }}
                className="group bg-glass border border-border rounded-3xl overflow-hidden hover:border-border-hover transition-all duration-500 flex flex-col h-full hover:shadow-xl hover:-translate-y-2 backdrop-blur-xl"
              >
                <div className="h-56 w-full relative overflow-hidden bg-bg-card">
                  <div 
                    className="absolute inset-0 bg-cover bg-center group-hover:scale-110 transition-transform duration-700" 
                    style={{ backgroundImage: `url(${city.image})` }}
                  ></div>
                  <div className="absolute inset-0 bg-black/40 group-hover:bg-black/10 transition-colors duration-500"></div>
                  
                  <div className="absolute top-4 right-4 bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-white/10 shadow-lg">
                    <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
                    <span className="text-xs text-white font-medium">{city.popularity}</span>
                  </div>
                </div>
                
                <div className="p-6 flex-1 flex flex-col relative">
                  <div className="absolute top-0 left-6 right-6 h-px bg-gradient-to-r from-transparent via-border to-transparent transform -translate-y-full transition-colors"></div>
                  
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="text-2xl font-medium tracking-tight text-text-primary group-hover:text-accent transition-colors">{city.name}</h3>
                      <p className="text-sm text-text-muted flex items-center gap-1.5 mt-1 transition-colors">
                        <Map className="w-3.5 h-3.5" /> {city.country}
                      </p>
                    </div>
                    <span className="font-mono text-sm text-text-primary bg-glass px-2.5 py-1 rounded-lg border border-border transition-colors">
                      {city.cost_index.replace(/\$/g, currency)}
                    </span>
                  </div>
                  
                  <p className="text-sm text-text-muted mt-3 mb-8 line-clamp-3 leading-relaxed group-hover:text-text-secondary transition-colors">
                    {city.description}
                  </p>
                  
                  <div className="mt-auto flex flex-col gap-3">
                    <button 
                      onClick={() => onSelectCity?.(city.city_id)}
                      className="w-full py-3 rounded-xl bg-text-primary text-bg-main hover:opacity-90 transition-all font-medium flex items-center justify-center gap-2 active:scale-95 duration-200 shadow-md"
                    >
                      <Plus className="w-4 h-4" /> Add to Trip
                    </button>
                    <button 
                      onClick={() => onExploreActivities?.(city.city_id)}
                      className="w-full py-3 rounded-xl bg-glass text-text-primary hover:bg-glass-hover border border-border transition-all text-sm flex items-center justify-center gap-2 group/btn"
                    >
                      Explore Activities <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filteredCities.length === 0 && (
          <motion.div 
            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="text-center py-32 border border-dashed border-border rounded-3xl bg-glass backdrop-blur-xl mt-8 transition-colors"
          >
            <Search className="w-10 h-10 text-text-muted mx-auto mb-5 opacity-50" />
            <h3 className="text-text-primary text-xl font-medium mb-2 transition-colors">No destinations found</h3>
            <p className="text-text-muted transition-colors">Try adjusting your search or filters to see more results.</p>
            <button 
              onClick={() => { setSearchTerm(''); setActiveRegion('All'); setCostFilter('All'); }}
              className="mt-8 px-6 py-2.5 bg-glass text-text-primary rounded-xl border border-border hover:bg-glass-hover transition-colors"
            >
              Clear Filters
            </button>
          </motion.div>
        )}

      </div>
    </div>
  );
}
