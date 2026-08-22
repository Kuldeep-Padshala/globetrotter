import React, { useState } from 'react';
import { 
  Camera, 
  MapPin, 
  Heart, 
  Trash2, 
  Settings, 
  ShieldAlert, 
  LogOut, 
  Award, 
  Compass, 
  Globe, 
  CreditCard, 
  Bell, 
  Sparkles, 
  CheckCircle2, 
  ExternalLink,
  Plus,
  Plane,
  X,
  Lock,
  Smartphone,
  Check
} from 'lucide-react';

const INITIAL_SAVED_DESTINATIONS = [
  { 
    id: 1, 
    city: "Kyoto & Arashiyama", 
    country: "Japan", 
    priceTrend: "$850 Flight Deal", 
    bestSeason: "Oct - Nov (Autumn Foliage)",
    image: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80" 
  },
  { 
    id: 2, 
    city: "Santorini Caldera", 
    country: "Greece", 
    priceTrend: "Price Drop -15%", 
    bestSeason: "May - Sep (Summer Beach)",
    image: "https://images.unsplash.com/photo-1613395877344-13d4a8e0d49e?w=600&q=80" 
  },
  { 
    id: 3, 
    city: "Banff National Park", 
    country: "Canada", 
    priceTrend: "Peak Season", 
    bestSeason: "Jul - Aug (Emerald Lakes)",
    image: "https://images.unsplash.com/photo-1603565816030-6b389eeb23cb?w=600&q=80" 
  },
  { 
    id: 4, 
    city: "Reykjavik & Aurora", 
    country: "Iceland", 
    priceTrend: "Bucket List", 
    bestSeason: "Nov - Feb (Northern Lights)",
    image: "https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=600&q=80" 
  }
];

const TRAVEL_BADGES = [
  { id: 'b1', name: 'Globe Nomad', desc: 'Visited 10+ countries', icon: '🌍', unlocked: true },
  { id: 'b2', name: 'Alpine Master', desc: 'Ascended Swiss & Rockies summits', icon: '🏔️', unlocked: true },
  { id: 'b3', name: 'Michelin Chaser', desc: 'Dined at 8 verified Michelin tables', icon: '🍷', unlocked: true },
  { id: 'b4', name: 'Budget Prodigy', desc: 'Stayed 15% under budget on 3 trips', icon: '⚡', unlocked: false },
];

export default function ProfileSettingsScreen({ formatMoney, currency, setCurrency, onNavigate }) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'passport' | 'saved' | 'security'
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState("");
  
  let user = { name: 'Jordan Doe', email: 'jordan@example.com' };
  try {
    const storedUser = localStorage.getItem('user');
    if (storedUser && storedUser !== 'undefined') {
      user = JSON.parse(storedUser);
    }
  } catch (e) {
    console.error('Error parsing user from localStorage', e);
  }

  // Form fields
  const [fullName, setFullName] = useState(user.name);
  const [email, setEmail] = useState(user.email || "jordan.doe@globetrotter.io");
  const [language, setLanguage] = useState("en");
  const [homeAirport, setHomeAirport] = useState("JFK - New York");
  const [avatarUrl, setAvatarUrl] = useState("https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&h=300&q=80");
  const [showAvatarPrompt, setShowAvatarPrompt] = useState(false);
  const [newAvatarInput, setNewAvatarInput] = useState("");

  const [savedDestinations, setSavedDestinations] = useState(INITIAL_SAVED_DESTINATIONS);
  const [stats, setStats] = useState({ countries: 0, stops: 0, distance: 0, budget: 0 });

  React.useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await fetch('http://localhost:5000/api/trips', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        if (res.ok) {
          const trips = await res.json();
          let totalBudget = 0;
          let totalStops = 0;
          const countries = new Set();
          
          for (const trip of trips) {
            totalBudget += Number(trip.TotalBudget || 0);
            
            // fetch stops for this trip
            const tripRes = await fetch(`http://localhost:5000/api/trips/${trip.TripID}`, {
              headers: { 'Authorization': `Bearer ${token}` }
            });
            if (tripRes.ok) {
              const tripData = await tripRes.json();
              if (tripData.stops) {
                totalStops += tripData.stops.length;
                tripData.stops.forEach(s => {
                  if (s.Country) countries.add(s.Country);
                });
              }
            }
          }
          
          setStats({
            countries: countries.size,
            stops: totalStops,
            distance: totalStops * 450,
            budget: totalBudget
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    fetchStats();
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    }, 800);
  };

  const handleRemoveSaved = (id) => {
    setSavedDestinations(savedDestinations.filter(d => d.id !== id));
  };

  const handleUpdateAvatar = (e) => {
    e.preventDefault();
    if (newAvatarInput) {
      setAvatarUrl(newAvatarInput);
      setNewAvatarInput("");
      setShowAvatarPrompt(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 relative z-10 mb-8">
        <div className="flex items-center gap-6">
          <div className="relative group">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-border shadow-lg bg-bg-card">
              <img
                src={avatarUrl}
                alt={fullName}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAvatarPrompt(true)}
              className="absolute bottom-0 right-0 p-2 rounded-full bg-text-primary text-bg-main hover:opacity-90 shadow-lg transition-transform active:scale-90"
              title="Change Profile Photo"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="px-3 py-1 rounded-full bg-glass text-accent text-xs font-bold border border-border flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" /> Gold Explorer
              </span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-black text-text-primary tracking-tight">
              {fullName}
            </h1>
            <p className="text-sm text-text-muted mt-2 font-medium flex items-center gap-2">
              <span>{email}</span>
              <span>•</span>
              <span>{homeAirport}</span>
            </p>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              localStorage.removeItem('activeTab');
              localStorage.removeItem('activeTripId');
              window.location.reload();
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-border bg-glass hover:bg-glass-hover text-text-muted text-sm font-bold transition-colors shadow-sm"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
      
      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        <div className="p-5 rounded-2xl bg-glass border border-border hover:bg-glass-hover transition-colors">
          <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Countries</div>
          <div className="text-2xl font-black text-text-primary mt-1">{stats.countries} 🌍</div>
        </div>
        <div className="p-5 rounded-2xl bg-glass border border-border hover:bg-glass-hover transition-colors">
          <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Stops</div>
          <div className="text-2xl font-black text-text-primary mt-1">{stats.stops} 📍</div>
        </div>
        <div className="p-5 rounded-2xl bg-glass border border-border hover:bg-glass-hover transition-colors">
          <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Distance</div>
          <div className="text-2xl font-black text-text-primary mt-1">{stats.distance}km</div>
        </div>
        <div className="p-5 rounded-2xl bg-glass border border-border hover:bg-glass-hover transition-colors">
          <div className="text-xs font-bold text-text-muted uppercase tracking-wider">Budget</div>
          <div className="text-2xl font-black text-accent mt-1">{formatMoney(stats.budget)}</div>
        </div>
      </div>

      {/* Tab Navigation for Profile Suite */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-glass border border-border/80 dark:border-border/80 overflow-x-auto">
        {[
          { id: 'profile', label: 'Personal Information & Preferences', icon: Settings },
          { id: 'saved', label: 'Saved Destinations Wishlist', icon: Heart, count: savedDestinations.length },
          { id: 'passport', label: 'Digital Passport & Badges', icon: Award },
          { id: 'security', label: 'Account Security & Danger Zone', icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                isActive
                  ? 'bg-bg-card text-accent shadow-md scale-[1.01]'
                  : 'text-text-muted dark:text-text-muted hover:text-text-primary'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span className="px-2 py-0.5 rounded-full text-[10px] bg-glass">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: PROFILE & PREFERENCES */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-8 p-8 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl">
            <div className="pb-6 mb-6 border-b border-border flex items-center justify-between">
              <div>
                <h3 className="text-xl font-black text-text-primary">Profile Details</h3>
                <p className="text-xs text-text-muted mt-0.5">Manage your identity, communications, and preferred language.</p>
              </div>
              {saveSuccess && (
                <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-accent border border-emerald-500/20 animate-in fade-in">
                  <Check className="w-3.5 h-3.5" /> Saved Successfully
                </span>
              )}
            </div>

            <form onSubmit={handleSave} className="space-y-6">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-text-muted block mb-1.5">
                    Full Legal Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted block mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-text-muted block mb-1.5">
                    Language Preference
                  </label>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                  >
                    <option value="en">English (United States)</option>
                    <option value="fr">Français (France)</option>
                    <option value="es">Español (España)</option>
                    <option value="ja">日本語 (Japanese)</option>
                    <option value="de">Deutsch (German)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-text-muted block mb-1.5">
                    Base Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-4 py-3 rounded-2xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                  >
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="JPY">JPY (¥) - Japanese Yen</option>
                    <option value="INR">INR (₹) - Indian Rupee</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-text-muted block mb-1.5">
                  Home Departure Hub / Airport
                </label>
                <input
                  type="text"
                  value={homeAirport}
                  onChange={(e) => setHomeAirport(e.target.value)}
                  className="w-full px-4 py-3 rounded-2xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                />
              </div>

              {/* Save Button */}
              <div className="pt-4 flex items-center justify-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-8 py-3.5 rounded-2xl bg-text-primary text-bg-main hover:opacity-90 text-sm font-black shadow-xl shadow-accent/25 transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                  {isSaving ? "Saving Updates..." : "Save Changes"}
                </button>
              </div>

            </form>
          </div>

          {/* Right Sidebar Preferences HUD */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-7 rounded-3xl bg-gradient-to-br from-glass-hover to-bg-card text-white shadow-xl">
              <Sparkles className="w-6 h-6 text-amber-400 mb-3" />
              <h4 className="text-lg font-black">AI Itinerary Assistant</h4>
              <p className="text-xs text-accent mt-1 leading-relaxed">
                GlobeTrotter AI automatically recommends Michelin spots and flight price drops tailored to your {homeAirport} origin.
              </p>
              <div className="mt-4 pt-4 border-t border-border flex items-center justify-between text-xs">
                <span>Smart Auto-Budgeting</span>
                <span className="font-bold text-emerald-400">Enabled</span>
              </div>
            </div>

            <div className="p-7 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl">
              <h4 className="text-sm font-bold text-text-primary flex items-center gap-2 mb-3">
                <Bell className="w-4 h-4 text-accent" /> Notification Rules
              </h4>
              <div className="space-y-3 text-xs font-medium text-text-primary">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded accent-indigo-600 w-4 h-4" />
                  <span>Daily budget burn-rate alerts</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded accent-indigo-600 w-4 h-4" />
                  <span>Transit gap recommendations</span>
                </label>
                <label className="flex items-center gap-3 cursor-pointer">
                  <input type="checkbox" defaultChecked className="rounded accent-indigo-600 w-4 h-4" />
                  <span>Shared itinerary collaborator copies</span>
                </label>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* TAB CONTENT: SAVED DESTINATIONS */}
      {activeTab === 'saved' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl font-black text-text-primary flex items-center gap-2">
                <Heart className="w-6 h-6 text-rose-500" />
                Dream Destinations & Bucket List
              </h3>
              <p className="text-xs text-text-muted mt-0.5">
                Saved travel ideas ready to convert into multi-city itineraries with 1 click.
              </p>
            </div>
            <button
              onClick={() => alert("Search more destinations in Discovery Search")}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-text-primary text-bg-main hover:opacity-90 text-xs font-bold shadow-lg shadow-accent/25"
            >
              <Plus className="w-4 h-4" />
              <span>Explore New Cities</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {savedDestinations.map((dest) => (
              <div
                key={dest.id}
                className="group rounded-3xl bg-bg-card border border-border shadow-xl overflow-hidden backdrop-blur-3xl shadow-xl flex flex-col justify-between"
              >
                <div className="relative h-44 w-full overflow-hidden">
                  <img
                    src={dest.image}
                    alt={dest.city}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
                  
                  <button
                    onClick={() => handleRemoveSaved(dest.id)}
                    className="absolute top-3 right-3 p-2 rounded-full bg-black/40 hover:bg-rose-600 text-white backdrop-blur-md transition-colors"
                    title="Remove from wishlist"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <span className="px-2 py-0.5 rounded-md bg-bg-card/20 backdrop-blur-md text-[10px] font-extrabold uppercase">
                      {dest.priceTrend}
                    </span>
                    <h4 className="text-base font-black mt-1">{dest.city}</h4>
                    <div className="text-[11px] text-text-muted font-medium flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-rose-400" /> {dest.country}
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-glass/50 dark:bg-bg-card/40 flex items-center justify-between gap-2 border-t border-border">
                  <span className="text-[11px] text-text-muted font-medium">{dest.bestSeason}</span>
                  <button
                    onClick={() => alert(`Starting new itinerary builder for ${dest.city}...`)}
                    className="px-3 py-1.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 text-xs font-bold transition-transform active:scale-95"
                  >
                    Plan Trip
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB CONTENT: DIGITAL PASSPORT */}
      {activeTab === 'passport' && (
        <div className="space-y-6">
          <div className="p-8 rounded-3xl bg-gradient-to-br from-bg-card to-bg-main text-white border border-border shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
              <div>
                <span className="px-3 py-1 rounded-full bg-glass-hover text-amber-300 text-xs font-black uppercase">
                  🏆 Verified Travel Milestone
                </span>
                <h3 className="text-3xl font-black mt-2">Digital Explorer Passport</h3>
                <p className="text-xs text-accent mt-1">
                  Automated stamps unlocked based on completed multi-city itineraries and budget discipline.
                </p>
              </div>
              <div className="text-right">
                <div className="text-3xl font-black text-amber-400">Level 4</div>
                <div className="text-xs text-text-muted">Next milestone: 20 Countries</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-6">
              {TRAVEL_BADGES.map((b) => (
                <div
                  key={b.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    b.unlocked
                      ? 'bg-bg-card/10 border-border text-white'
                      : 'bg-black/30 border-border/5 opacity-50'
                  }`}
                >
                  <div className="text-3xl mb-2">{b.icon}</div>
                  <h4 className="font-bold text-sm">{b.name}</h4>
                  <p className="text-xs text-accent mt-1">{b.desc}</p>
                  <div className="mt-3">
                    {b.unlocked ? (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                        ✓ Unlocked
                      </span>
                    ) : (
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-bg-card text-text-muted">
                        🔒 In Progress
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB CONTENT: SECURITY & DANGER ZONE */}
      {activeTab === 'security' && (
        <div className="space-y-6">
          <div className="p-8 rounded-3xl bg-bg-card border border-border shadow-xl backdrop-blur-3xl shadow-xl">
            <h3 className="text-xl font-black text-text-primary mb-2">Password & Authentication</h3>
            <p className="text-xs text-text-muted mb-6">Manage session credentials and 2-factor authentication.</p>
            
            <div className="space-y-4 max-w-md">
              <div>
                <label className="text-xs font-bold text-text-muted block mb-1">Current Password</label>
                <input
                  type="password"
                  defaultValue="••••••••••••"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium"
                />
              </div>
              <button
                type="button"
                onClick={() => alert("Password reset link sent to your email.")}
                className="px-5 py-2.5 rounded-xl bg-glass hover:bg-glass text-xs font-bold text-text-muted">
                Change Password
              </button>
            </div>
          </div>

          {/* HIGH CONTRAST DANGER ZONE */}
          <div className="p-8 rounded-3xl bg-rose-500/10 border-2 border-rose-500/30 text-rose-900 dark:text-rose-200 shadow-2xl relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="flex items-start gap-4">
                <div className="p-3.5 rounded-2xl bg-rose-500 text-white shrink-0 shadow-lg shadow-rose-500/30">
                  <ShieldAlert className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-rose-900 dark:text-rose-100">Danger Zone: Delete Account</h3>
                  <p className="text-xs text-rose-700 dark:text-rose-300/90 mt-1 max-w-xl leading-relaxed">
                    Permanently purge your traveler profile, all saved itineraries, shared link tokens, and historical budget ledgers. This action is irreversible.
                  </p>
                </div>
              </div>

              {/* Trigger destructive dialog */}
              <button
                onClick={() => setShowDeleteModal(true)}
                className="flex items-center justify-center gap-2 px-6 py-3.5 bg-rose-600 hover:bg-rose-700 text-white rounded-2xl text-xs font-black shadow-xl shadow-rose-500/30 transition-all hover:scale-105 active:scale-95 shrink-0"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete My Account</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AVATAR PHOTO PROMPT MODAL */}
      {showAvatarPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-glass/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-bg-card border border-border shadow-2xl p-7 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowAvatarPrompt(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-glass-hover text-text-muted"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase mb-1">
              <Camera className="w-4 h-4" /> Update Avatar
            </div>
            <h2 className="text-2xl font-black text-text-primary">Change Profile Photo</h2>
            <p className="text-xs text-text-muted mt-1 mb-6">
              Paste an image URL or choose one of our verified traveler avatars.
            </p>

            <form onSubmit={handleUpdateAvatar} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted block mb-1">Image URL</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={newAvatarInput}
                  onChange={(e) => setNewAvatarInput(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <div className="text-xs font-bold text-text-muted mb-2">Preset Avatars:</div>
                <div className="flex items-center gap-3">
                  {[
                    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
                    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
                    "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150",
                    "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150"
                  ].map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt="Preset"
                      onClick={() => { setAvatarUrl(url); setShowAvatarPrompt(false); }}
                      className="w-12 h-12 rounded-2xl object-cover cursor-pointer hover:scale-110 border-2 hover:border-indigo-500 transition-transform"
                    />
                  ))}
                </div>
              </div>

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAvatarPrompt(false)}
                  className="px-5 py-2.5 rounded-xl text-sm font-bold text-text-primary hover:bg-glass"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 text-sm font-bold shadow-lg shadow-accent/25"
                >
                  Apply Photo
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DANGER ZONE CONFIRMATION MODAL */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-glass/70 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-bg-card border-2 border-rose-500/40 shadow-2xl p-7 relative animate-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 text-rose-600 font-bold mb-2">
              <ShieldAlert className="w-6 h-6 shrink-0" />
              <h3 className="text-xl font-black">Confirm Account Deletion</h3>
            </div>
            
            <p className="text-xs text-text-primary leading-relaxed mt-2">
              This will immediately purge all multi-city itineraries, budget logs, and public share links. Type <strong>DELETE</strong> below to confirm.
            </p>

            <div className="mt-4">
              <input
                type="text"
                placeholder="Type DELETE"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/30 text-sm font-mono text-rose-600 focus:outline-none focus:ring-2 focus:ring-rose-500"
              />
            </div>

            <div className="pt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => { setShowDeleteModal(false); setDeleteConfirmationText(""); }}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-text-primary hover:bg-glass"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteConfirmationText !== "DELETE"}
                onClick={() => {
                  alert("Account deleted. Redirecting to signup...");
                  setShowDeleteModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black shadow-lg shadow-rose-500/30 transition-all disabled:opacity-30"
              >
                Permanently Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
