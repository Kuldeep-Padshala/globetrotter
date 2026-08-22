import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CalendarDays, 
  List, 
  MapPin, 
  Clock, 
  Edit3, 
  Navigation, 
  Coffee, 
  Camera, 
  ChevronDown, 
  ChevronUp,
  Sun,
  CloudSun,
  CloudRain,
  Snowflake,
  Sparkles,
  Plus,
  Compass,
  ArrowRight,
  CheckCircle2,
  Ticket,
  Eye,
  Trash2,
  X,
  Share2,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Map,
  Layers,
  Umbrella,
  RefreshCw
} from 'lucide-react';

const INITIAL_ITINERARY = [];

export default function TripTimelineScreen({ activeTripId, formatMoney }) {
  const [viewMode, setViewMode] = useState("timeline"); // "timeline" | "calendar" | "map"
  const [weatherMode, setWeatherMode] = useState("sunny"); // 'sunny' | 'rain' | 'snow'
  const [expandedDays, setExpandedDays] = useState(["day1", "day2"]);
  const [itinerary, setItinerary] = useState(INITIAL_ITINERARY);
  const [selectedCalendarDate, setSelectedCalendarDate] = useState("Sep 12, 2026");
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    const fetchItinerary = async () => {
      if (!activeTripId) { setLoading(false); return; }
      try {
        const token = localStorage.getItem('token');
        const res = await fetch(`http://localhost:5000/api/trips/${activeTripId}`, {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const tripData = await res.json();
          if (tripData.stops) {
            const timelineData = tripData.stops.map((s, index) => ({
              id: `day${index + 1}`,
              dayNum: index + 1,
              day: `Day ${index + 1}`,
              date: new Date(s.ArrivalDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
              city: `${s.CityName}, ${s.Country}`,
              cityPhoto: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
              transitInfo: s.Notes || "",
              activities: []
            }));
            setItinerary(timelineData);
            if (timelineData.length > 0) {
              setExpandedDays([timelineData[0].id]);
              setSelectedCalendarDate(timelineData[0].date);
            }
          }
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchItinerary();
  }, [activeTripId]);

  // Edit Modal State
  const [editingActivity, setEditingActivity] = useState(null);
  const [editTitle, setEditTitle] = useState("");
  const [editTime, setEditTime] = useState("");

  // Add Activity Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDayForAdd, setSelectedDayForAdd] = useState("day1");
  const [newTitle, setNewTitle] = useState("");
  const [newTime, setNewTime] = useState("02:00 PM");
  const [newCost, setNewCost] = useState("50");

  const toggleDay = (id) => {
    setExpandedDays(prev => 
      prev.includes(id) ? prev.filter(dayId => dayId !== id) : [...prev, id]
    );
  };

  const expandAll = () => {
    setExpandedDays(itinerary.map(d => d.id));
  };

  const collapseAll = () => {
    setExpandedDays([]);
  };

  // Reorder Activity Function (Move Up / Down)
  const handleReorderActivity = (dayId, actIndex, direction) => {
    setItinerary(prev => prev.map(d => {
      if (d.id !== dayId) return d;
      const newActs = [...d.activities];
      const targetIndex = direction === 'up' ? actIndex - 1 : actIndex + 1;
      if (targetIndex < 0 || targetIndex >= newActs.length) return d;
      
      const temp = newActs[actIndex];
      newActs[actIndex] = newActs[targetIndex];
      newActs[targetIndex] = temp;

      return { ...d, activities: newActs };
    }));
  };

  // Swap activity to indoor alternative when rainy/snowy
  const handleSwapIndoor = (dayId, actId, newTitle) => {
    setItinerary(prev => prev.map(d => {
      if (d.id !== dayId) return d;
      return {
        ...d,
        activities: d.activities.map(a => a.id === actId ? { ...a, title: newTitle, tag: "Indoor Backup", isOutdoor: false } : a)
      };
    }));
  };

  const handleOpenEdit = (act, dayId) => {
    setEditingActivity({ ...act, dayId });
    setEditTitle(act.title);
    setEditTime(act.time);
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingActivity) return;
    setItinerary(prev => prev.map(d => {
      if (d.id !== editingActivity.dayId) return d;
      return {
        ...d,
        activities: d.activities.map(a => a.id === editingActivity.id ? { ...a, title: editTitle, time: editTime } : a)
      };
    }));
    setEditingActivity(null);
  };

  const handleAddActivity = (e) => {
    e.preventDefault();
    if (!newTitle) return;
    const newAct = {
      id: `act-${Date.now()}`,
      time: newTime,
      duration: "1h 30m",
      title: newTitle,
      type: "activity",
      tag: "Custom Stop",
      status: "Added",
      cost: parseFloat(newCost) || 0,
      icon: Camera,
      isOutdoor: false
    };

    setItinerary(prev => prev.map(d => {
      if (d.id === selectedDayForAdd) {
        return { ...d, activities: [...d.activities, newAct] };
      }
      return d;
    }));

    setNewTitle("");
    setShowAddModal(false);
  };

  // Compute dynamic weather info based on simulator mode
  const getWeatherDetails = (city) => {
    if (weatherMode === 'rain') {
      return { text: '16°C Rain Showers', icon: CloudRain, color: 'text-sky-500', alert: 'Rain expected. Indoor backup plans active.' };
    }
    if (weatherMode === 'snow') {
      return { text: '-2°C Alpine Snow', icon: Snowflake, color: 'text-accent', alert: 'Cold snow front. Thermal gear required.' };
    }
    return { text: '24°C Sunny & Clear', icon: Sun, color: 'text-amber-500', alert: 'Optimal outdoor weather conditions.' };
  };

  const selectedDayData = itinerary.find(d => d.date === selectedCalendarDate) || itinerary[0] || { day: 'No Days', date: '', city: 'No trip selected', activities: [], transitInfo: '' };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header & Controls Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-glass backdrop-blur-3xl p-6 rounded-3xl border border-border backdrop-blur-3xl shadow-xl">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-accent uppercase tracking-widest mb-1">
            <Compass className="w-3.5 h-3.5" /> Interactive Trip Orchestration
          </div>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-text-primary">
            Trip Calendar & Timeline
          </h1>
          <p className="text-sm text-text-muted mt-1">
            Chronological multi-city route visualization with real-time transit & live weather simulation.
          </p>
        </div>

        {/* View Switcher & Action Tools */}
        <div className="flex flex-wrap items-center gap-3">
          
          <div className="flex items-center p-1.5 rounded-2xl bg-glass border border-slate-200/80 dark:border-slate-700/80">
            <button
              onClick={() => setViewMode("timeline")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                viewMode === "timeline"
                  ? "bg-bg-card text-accent shadow-md scale-[1.02]"
                  : "text-slate-600 dark:text-text-muted hover:text-text-primary"
              }`}
            >
              <List className="w-4 h-4" />
              <span>Timeline</span>
            </button>

            <button
              onClick={() => setViewMode("calendar")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                viewMode === "calendar"
                  ? "bg-bg-card text-accent shadow-md scale-[1.02]"
                  : "text-slate-600 dark:text-text-muted hover:text-text-primary"
              }`}
            >
              <CalendarDays className="w-4 h-4" />
              <span>Calendar</span>
            </button>

            <button
              onClick={() => setViewMode("map")}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                viewMode === "map"
                  ? "bg-bg-card text-accent shadow-md scale-[1.02]"
                  : "text-slate-600 dark:text-text-muted hover:text-text-primary"
              }`}
            >
              <Map className="w-4 h-4" />
              <span>Route Map</span>
            </button>
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-text-primary text-bg-main hover:opacity-90 text-xs font-bold shadow-lg shadow-accent/25 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Add Event</span>
          </button>
        </div>
      </div>

      {/* WOW FACTOR: LIVE WEATHER SIMULATOR & ADAPTATION BAR */}
      <div className="p-5 rounded-3xl bg-bg-card text-text-primary border border-border shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-2xl bg-glass-hover text-accent">
            <Umbrella className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-black text-white">Interactive Weather Simulator</h3>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent/30 text-accent">AI Enabled</span>
            </div>
            <p className="text-xs text-text-muted mt-0.5">Test how GlobeTrotter automatically recommends indoor activity swaps when rain strikes.</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-white/10 backdrop-blur-md self-start sm:self-auto">
          {[
            { id: 'sunny', label: '☀️ Sunny', icon: Sun },
            { id: 'rain', label: '🌧️ Rain Alert', icon: CloudRain },
            { id: 'snow', label: '❄️ Alpine Snow', icon: Snowflake },
          ].map((w) => (
            <button
              key={w.id}
              onClick={() => setWeatherMode(w.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                weatherMode === w.id
                  ? 'bg-accent text-white shadow-md scale-105'
                  : 'text-text-muted hover:text-white'
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
      </div>

      {/* 1. TIMELINE MODE */}
      {viewMode === "timeline" && (
        <motion.div 
          key="timeline"
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.5 }}
          className="relative pl-6 md:pl-10 space-y-6"
        >
          {/* Quick Helper Bar */}
          <div className="flex items-center justify-between text-xs px-2 text-text-muted font-medium pb-4">
            <div className="flex items-center gap-4">
              <span>Showing {itinerary.length} Days Across {new Set(itinerary.map(i => i.city)).size || 0} Cities</span>
              <span className="hidden sm:inline">•</span>
              <span className="hidden sm:inline text-accent font-semibold">
                ✨ Drag Handles & Reorder Enabled
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={expandAll} className="hover:text-accent font-bold">Expand All</button>
              <span>|</span>
              <button onClick={collapseAll} className="hover:text-accent font-bold">Collapse All</button>
            </div>
          </div>

          {/* Premium Bold Guide Wire */}
          <motion.div 
            initial={{ height: 0 }} animate={{ height: '100%' }} transition={{ duration: 1.5, ease: "easeInOut" }}
            className="absolute top-16 left-[38.5px] md:left-[54.5px] w-[3px] rounded-full bg-gradient-to-b from-accent via-accent/40 to-transparent shadow-[0_0_12px_var(--accent)] opacity-80"
          ></motion.div>
          
          <div className="space-y-16 pt-2">
            {itinerary.map((day, idx) => {
              const isExpanded = expandedDays.includes(day.id);
              const weather = getWeatherDetails(day.city);
              const WeatherIcon = weather.icon;

              return (
              <motion.div 
                initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.7, delay: idx * 0.1 }}
                key={day.id} className="relative"
              >
                
                {/* Day Header */}
                <div className="flex items-center gap-5 mb-8">
                  <div className="relative z-10 w-10 h-10 rounded-full bg-bg-card border border-border flex items-center justify-center -ml-5 shadow-lg backdrop-blur-md transition-colors">
                    <span className="text-text-primary text-sm font-medium transition-colors">{String(day.dayNum).padStart(2, '0')}</span>
                  </div>
                  <div onClick={() => toggleDay(day.id)} className="flex items-center justify-between flex-1 bg-glass border border-border rounded-2xl px-6 py-4 backdrop-blur-xl hover:bg-glass-hover transition-colors shadow-sm cursor-pointer group">
                    <div className="flex items-center gap-4">
                      <img src={day.cityPhoto} alt={day.city} className="w-12 h-12 rounded-xl object-cover shadow-sm hidden sm:block" />
                      <div>
                        <h2 className="text-text-primary font-medium text-lg transition-colors flex items-center gap-2">
                          {day.city}
                          <span className="text-xs px-2.5 py-0.5 rounded-full bg-bg-card font-bold text-text-primary border border-border">
                            {day.date}
                          </span>
                        </h2>
                        <div className="flex items-center gap-3 text-sm text-text-muted mt-1 transition-colors">
                          <span className={`flex items-center gap-1 font-medium`}>
                            <WeatherIcon className="w-4 h-4" /> {weather.text}
                          </span>
                          <span>•</span>
                          <span>{day.transitInfo}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="bg-glass border border-border px-4 py-1.5 rounded-full text-sm font-mono text-text-primary shadow-inner transition-colors hidden md:block">
                        {day.activities.length} Stops
                      </div>
                      <div className="p-2 rounded-xl bg-glass text-text-muted group-hover:text-text-primary transition-colors">
                        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Activities */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="pl-10 space-y-5 overflow-hidden"
                    >
                      {day.activities.map((act, i) => {
                        const Icon = act.icon;
                        const showWeatherWarning = weatherMode !== 'sunny' && act.isOutdoor;

                        return (
                          <motion.div 
                            initial={{ opacity: 0, y: 15 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: i * 0.1 }}
                            key={act.id} className="flex gap-5 group"
                          >
                            <div className="w-24 pt-1.5 shrink-0 text-right flex flex-col items-end gap-1">
                              <span className="text-xs font-mono text-text-muted group-hover:text-text-primary transition-colors duration-300">
                                {act.time}
                              </span>
                              
                              {/* Reorder Handles */}
                              <div className="flex items-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => handleReorderActivity(day.id, i, 'up')} disabled={i === 0} className="p-1 text-text-muted hover:text-accent disabled:opacity-20"><ArrowUp className="w-3 h-3"/></button>
                                <GripVertical className="w-3 h-3 text-text-muted" />
                                <button onClick={() => handleReorderActivity(day.id, i, 'down')} disabled={i === day.activities.length - 1} className="p-1 text-text-muted hover:text-accent disabled:opacity-20"><ArrowDown className="w-3 h-3"/></button>
                              </div>
                            </div>
                            
                            <div className={`flex-1 bg-glass border border-border hover:border-accent/40 rounded-2xl p-5 transition-all duration-300 hover:bg-glass-hover hover:shadow-lg backdrop-blur-md relative ${showWeatherWarning ? 'border-amber-500/40 bg-amber-500/5' : ''}`}>
                              
                              <div className="flex justify-between items-start mb-3">
                                <div className="flex items-start gap-3">
                                  <div className="p-2 rounded-xl bg-glass border border-border text-accent">
                                    <Icon className="w-4 h-4" />
                                  </div>
                                  <div>
                                    <h3 className="text-text-primary font-medium text-lg transition-colors flex items-center gap-2">
                                      {act.title}
                                    </h3>
                                    
                                    {showWeatherWarning && (
                                      <div className="text-[10px] font-bold mt-1 text-amber-500 flex items-center gap-1">
                                        ⚠️ Weather Advisory
                                      </div>
                                    )}
                                  </div>
                                </div>
                                
                                <div className="flex flex-col items-end gap-2">
                                  <span className="font-mono text-sm text-text-primary bg-glass border border-border px-2 py-1 rounded-md transition-colors">
                                    {act.cost > 0 ? formatMoney(act.cost) : 'Free'}
                                  </span>
                                  <button onClick={() => handleOpenEdit(act, day.id)} className="text-[10px] uppercase font-bold tracking-wider text-text-muted hover:text-accent transition-colors flex items-center gap-1">
                                    <Edit3 className="w-3 h-3"/> Edit
                                  </button>
                                </div>
                              </div>
                              
                              <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center gap-3">
                                  <span className="text-[10px] uppercase tracking-wider bg-bg-card text-text-muted px-2.5 py-1 rounded-full border border-border transition-colors">
                                    {act.tag}
                                  </span>
                                  <span className="text-[10px] uppercase tracking-wider bg-bg-card text-accent px-2.5 py-1 rounded-full border border-border transition-colors flex items-center gap-1">
                                    <CheckCircle2 className="w-3 h-3" /> {act.status}
                                  </span>
                                  <span className="flex items-center gap-1.5 text-xs text-text-muted font-mono transition-colors ml-2">
                                    <Clock className="w-3.5 h-3.5"/> {act.duration}
                                  </span>
                                </div>
                              </div>

                              {showWeatherWarning && act.indoorAlt && (
                                <div className="mt-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between">
                                  <span className="text-xs text-amber-600 font-medium">Rain backup: {act.indoorAlt}</span>
                                  <button onClick={() => handleSwapIndoor(day.id, act.id, act.indoorAlt)} className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-[11px] font-bold flex items-center gap-1">
                                    <RefreshCw className="w-3 h-3" /> Swap
                                  </button>
                                </div>
                              )}
                              
                            </div>
                          </motion.div>
                        );
                      })}
                      
                      <button
                        onClick={() => { setSelectedDayForAdd(day.id); setShowAddModal(true); }}
                        className="mt-2 ml-28 py-3 px-6 rounded-xl border border-dashed border-border hover:border-accent hover:bg-glass-hover text-xs font-medium text-text-muted hover:text-accent transition-all flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" /> Add activity to {day.day}
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            )})}
          </div>
        </motion.div>
      )}

      {/* 2. CALENDAR GRID VIEW */}
      {viewMode === "calendar" && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 animate-in fade-in duration-200">
          
          {/* Left Calendar Grid Matrix */}
          <div className="md:col-span-7 p-7 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-xl font-bold text-text-primary">September 2026</h3>
                <p className="text-xs text-text-muted">Trip active: Sep 12 - Sep 22</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-accent" />
                <span className="text-xs font-bold text-text-muted">Trip Days Highlighted</span>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-text-muted mb-3">
              <div>SUN</div><div>MON</div><div>TUE</div><div>WED</div><div>THU</div><div>FRI</div><div>SAT</div>
            </div>

            <div className="grid grid-cols-7 gap-2.5">
              {[...Array(30)].map((_, i) => {
                const dayNum = i + 1;
                const isTripDay = dayNum >= 12 && dayNum <= 15;
                const isSelected = selectedCalendarDate.includes(`Sep ${dayNum}`);

                return (
                  <button
                    key={i}
                    onClick={() => {
                      if (isTripDay) {
                        const matched = itinerary.find(d => d.date.includes(`Sep ${dayNum}`));
                        if (matched) setSelectedCalendarDate(matched.date);
                      }
                    }}
                    className={`aspect-square rounded-2xl flex flex-col items-center justify-center p-1 transition-all ${
                      isSelected
                        ? "bg-accent text-white font-black shadow-lg shadow-accent/30 scale-105"
                        : isTripDay
                        ? "bg-glass-hover text-accent font-bold border border-border hover:scale-105"
                        : "text-text-muted hover:bg-glass-hover"
                    }`}
                  >
                    <span className="text-sm">{dayNum}</span>
                    {isTripDay && (
                      <div className="flex gap-0.5 mt-1">
                        <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-glass0'}`} />
                        <span className={`w-1 h-1 rounded-full ${isSelected ? 'bg-white' : 'bg-purple-500'}`} />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Selected Date Schedule Pane */}
          <div className="md:col-span-5 p-7 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-border">
                <div>
                  <span className="text-xs font-extrabold text-accent uppercase">Selected Itinerary</span>
                  <h3 className="text-xl font-black text-text-primary mt-0.5">
                    {selectedDayData.day}: {selectedDayData.city}
                  </h3>
                  <div className="text-xs text-text-muted mt-1">{selectedDayData.date}</div>
                </div>
                <div className="text-right">
                  <span className="text-xs px-3 py-1 rounded-full bg-glass text-accent font-bold">
                    {selectedDayData.activities.length} Stops
                  </span>
                </div>
              </div>

              <div className="mt-6 space-y-4 max-h-[380px] overflow-y-auto pr-1">
                {selectedDayData.activities.map((act) => {
                  const Icon = act.icon;
                  return (
                    <div
                      key={act.id}
                      className="p-4 rounded-2xl bg-glass border border-border flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-xl bg-glass-hover text-accent mt-0.5">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="text-xs font-bold text-accent mb-0.5">
                            {act.time}
                          </div>
                          <div className="text-sm font-bold text-text-primary leading-snug">
                            {act.title}
                          </div>
                          <div className="text-xs text-text-muted mt-1">{act.tag} • {act.status}</div>
                        </div>
                      </div>
                      <div className="text-xs font-black text-text-primary shrink-0">
                        {act.cost > 0 ? formatMoney(act.cost) : 'Free'}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <button
              onClick={() => setViewMode("timeline")}
              className="mt-6 w-full py-3 rounded-2xl bg-glass hover:bg-slate-200 text-xs font-bold text-slate-700 dark:text-slate-300 transition-colors"
            >
              Open in Full Timeline Stream ➔
            </button>
          </div>

        </div>
      )}

      {/* 3. ROUTE MAP & MULTI-CITY TRANSIT MATRIX */}
      {viewMode === "map" && (
        <div className="p-8 rounded-3xl bg-bg-card border border-border shadow-2xl backdrop-blur-3xl shadow-xl animate-in fade-in duration-200 space-y-6">
          <div>
            <span className="text-xs font-bold text-accent uppercase">Geographical Journey</span>
            <h3 className="text-2xl font-black text-text-primary mt-0.5">Multi-City Travel Corridors</h3>
            <p className="text-xs text-text-muted">Direct distance and connected rail lines across your trip.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { from: "Paris (CDG)", to: "Lyon (Part-Dieu)", mode: "TGV High-Speed Rail", duration: "1h 58m", dist: "465 km", photo: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=400" },
              { from: "Lyon (Gare)", to: "Geneva (Cornavin)", mode: "TER Express Train", duration: "1h 45m", dist: "150 km", photo: "https://images.unsplash.com/photo-1524397058842-76b40a9a75c1?w=400" },
              { from: "Geneva", to: "Chamonix Mont-Blanc", mode: "Swiss Scenic Shuttle", duration: "1h 15m", dist: "82 km", photo: "https://images.unsplash.com/photo-1573108724029-4c46571d6490?w=400" },
            ].map((route, i) => (
              <div key={i} className="rounded-2xl overflow-hidden border border-border bg-glass flex flex-col justify-between">
                <div className="h-32 w-full relative">
                  <img src={route.photo} alt={route.from} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                  <div className="absolute bottom-2 left-3 text-white text-xs font-bold">
                    {route.from} ➔ {route.to}
                  </div>
                </div>
                <div className="p-4 space-y-2 text-xs">
                  <div className="flex justify-between text-text-muted">
                    <span>Transit Mode:</span>
                    <span className="font-bold text-text-primary">{route.mode}</span>
                  </div>
                  <div className="flex justify-between text-text-muted">
                    <span>Transit Time:</span>
                    <span className="font-bold text-accent">{route.duration}</span>
                  </div>
                  <div className="flex justify-between text-text-muted">
                    <span>Track Distance:</span>
                    <span className="font-bold text-text-primary">{route.dist}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* QUICK EDIT MODAL */}
      {editingActivity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-bg-card border border-border shadow-2xl p-7 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setEditingActivity(null)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-glass-hover text-text-muted"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase mb-1">
              <Edit3 className="w-4 h-4" /> Quick Edit Activity
            </div>
            <h2 className="text-2xl font-black text-text-primary">Modify Itinerary Stop</h2>
            <p className="text-xs text-text-muted mt-1 mb-6">
              Update scheduling time, location title, or booking details.
            </p>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Activity Name</label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Scheduled Time</label>
                <input
                  type="text"
                  required
                  value={editTime}
                  onChange={(e) => setEditTime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                />
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setEditingActivity(null)}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-text-primary hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 text-sm font-bold shadow-lg shadow-accent/25"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD ACTIVITY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-bg-card border border-border shadow-2xl p-7 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowAddModal(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-glass-hover text-text-muted"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase mb-1">
              <Plus className="w-4 h-4" /> Add Event
            </div>
            <h2 className="text-2xl font-black text-text-primary">New Itinerary Stop</h2>
            <p className="text-xs text-text-muted mt-1 mb-6">
              Append a new destination, restaurant or tour into your timeline.
            </p>

            <form onSubmit={handleAddActivity} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Assign to Day</label>
                <select
                  value={selectedDayForAdd}
                  onChange={(e) => setSelectedDayForAdd(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                >
                  {itinerary.map(d => (
                    <option key={d.id} value={d.id}>{d.day} — {d.city} ({d.date})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Activity Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sunset drinks at Montparnasse Tower"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Time</label>
                  <input
                    type="text"
                    required
                    value={newTime}
                    onChange={(e) => setNewTime(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300 block mb-1">Est. Cost ($)</label>
                  <input
                    type="number"
                    value={newCost}
                    onChange={(e) => setNewCost(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-text-primary hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 text-sm font-bold shadow-lg shadow-accent/25"
                >
                  Add to Itinerary
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
