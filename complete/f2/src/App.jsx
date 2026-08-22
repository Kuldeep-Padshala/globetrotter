import React, { useState, useEffect } from 'react';
import M2Dashboard from './components/M2_dashboard';
import M2ItineraryBuilder from './components/M2_itinerary_builder';
import M2ItineraryView from './components/M2_itinerary_view';
import M2CitySearch from './components/M2_city_search';
import M2ActivitySearch from './components/M2_activity_search';
import M2CreateTrip from './components/M2_create_trip';
import M2MyTrips from './components/M2_my_trips';
import LandingPage from './components/LandingPage';
import AboutUs from './components/AboutUs';
import Login from './components/auth/Login';
import Signup from './components/auth/Signup';
import ForgotPassword from './components/auth/ForgotPassword';
import OtpVerification from './components/auth/OtpVerification';
import NewPassword from './components/auth/NewPassword';
import M3Budget from './components/M3_budget';
import M3Profile from './components/M3_profile';
import M3Timeline from './components/M3_timeline';
import M3Shared from './components/M3_shared';
import { Compass, CalendarDays, Map, Activity, Moon, Sun, Monitor, Home, Info, LogIn, UserPlus, Wallet, User, Share2, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Lenis from 'lenis';

function AmbientBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-[-1]">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-accent/10 blur-[120px]" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-900/10 blur-[150px]" />
    </div>
  );
}

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'EUR', symbol: '€' },
  { code: 'GBP', symbol: '£' },
  { code: 'JPY', symbol: '¥' },
];

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));
  const [activeTab, setActiveTabState] = useState(localStorage.getItem('activeTab') || (isAuthenticated ? 'dashboard' : 'landing'));
  const [activeTripId, setActiveTripIdState] = useState(localStorage.getItem('activeTripId') || null);
  const [currency, setCurrency] = useState(CURRENCIES[0]);
  const [theme, setTheme] = useState('night');

  const setActiveTab = (tab) => {
    localStorage.setItem('activeTab', tab);
    setActiveTabState(tab);
  };

  const setActiveTripId = (id) => {
    if (id) {
      localStorage.setItem('activeTripId', id);
    } else {
      localStorage.removeItem('activeTripId');
    }
    setActiveTripIdState(id);
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      direction: 'vertical',
      gestureDirection: 'vertical',
      smooth: true,
      mouseMultiplier: 1,
      smoothTouch: false,
      touchMultiplier: 2,
      infinite: false,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);
    
    return () => lenis.destroy();
  }, []);

  const handleLoginSuccess = () => {
    setIsAuthenticated(true);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('activeTab');
    localStorage.removeItem('activeTripId');
    setIsAuthenticated(false);
    setActiveTab('landing');
    setActiveTripId(null);
  };

  const formatMoney = (amount) => {
    return `${currency.symbol}${amount.toLocaleString()}`;
  };

  const renderTab = () => {
    const props = { 
      currency: currency.symbol, 
      onNavigate: (tab) => setActiveTab(tab),
      formatMoney,
      setCurrency,
      activeTripId,
      setActiveTripId
    };
    
    if (!isAuthenticated) {
      switch (activeTab) {
        case 'landing': return <LandingPage setActiveTab={setActiveTab} />;
        case 'about': return <AboutUs />;
        case 'login': return <Login {...props} onLoginSuccess={handleLoginSuccess} />;
        case 'signup': return <Signup {...props} />;
        case 'forgot_password': return <ForgotPassword {...props} />;
        case 'otp': return <OtpVerification {...props} />;
        case 'new_password': return <NewPassword {...props} />;
        // Add auth fallbacks for unauthenticated builder attempts
        case 'builder': 
        case 'dashboard': return <Login {...props} onLoginSuccess={handleLoginSuccess} />;
        default: return <LandingPage setActiveTab={setActiveTab} />;
      }
    }

    switch (activeTab) {
      case 'dashboard': return <M2Dashboard {...props} />;
      case 'create_trip': return <M2CreateTrip {...props} />;
      case 'my_trips': return <M2MyTrips {...props} />;
      case 'builder': return <M2ItineraryBuilder {...props} />;
      case 'view': return <M2ItineraryView {...props} onEditMode={() => setActiveTab('builder')} />;
      case 'city': return <M2CitySearch {...props} onSelectCity={() => setActiveTab('builder')} onExploreActivities={() => setActiveTab('activity')} />;
      case 'activity': return <M2ActivitySearch {...props} onAddActivity={() => setActiveTab('builder')} />;
      case 'budget': return <M3Budget {...props} />;
      case 'profile': return <M3Profile {...props} />;
      case 'timeline': return <M3Timeline {...props} />;
      case 'shared': return <M3Shared {...props} />;
      default: return <M2Dashboard {...props} />;
    }
  };

  const navLinks = isAuthenticated 
    ? [
        { id: 'dashboard', icon: Home, label: 'Dashboard' },
        { id: 'builder', icon: Map, label: 'Builder' },
        { id: 'view', icon: CalendarDays, label: 'View' },
        { id: 'budget', icon: Wallet, label: 'Budget' },
        { id: 'timeline', icon: Clock, label: 'Timeline' },
        { id: 'shared', icon: Share2, label: 'Shared' },
        { id: 'profile', icon: User, label: 'Profile' },
      ]
    : [
        { id: 'landing', icon: Home, label: 'Home' },
        { id: 'about', icon: Info, label: 'About' },
        { id: 'login', icon: LogIn, label: 'Login' },
        { id: 'signup', icon: UserPlus, label: 'Sign Up' },
      ];

  return (
    <div className="min-h-screen bg-bg-main text-text-secondary font-sans selection:bg-accent/30 transition-colors duration-500">
      <AmbientBackground />

      
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-[1200px] px-4 flex justify-between items-center">
        
        {/* Left Side: Logo & Tabs */}
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-6 bg-glass border border-border p-3 rounded-2xl backdrop-blur-3xl shadow-lg transition-colors duration-500"
        >
          <button 
            onClick={() => setActiveTab(isAuthenticated ? 'dashboard' : 'landing')} 
            className="flex items-center gap-2 pl-2 hover:opacity-80 transition-opacity"
          >
            <Compass className="w-5 h-5 text-text-primary transition-colors" />
            <span className="text-lg font-medium text-text-primary tracking-tight transition-colors">GlobeTrotter</span>
          </button>
          
          <div className="flex gap-2">
            {navLinks.map(tab => (
              <button 
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative px-4 py-2 text-sm rounded-xl transition-colors group overflow-hidden"
              >
                {activeTab === tab.id && (
                  <motion.div 
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-glass-hover rounded-xl shadow-sm"
                  />
                )}
                <span className={`relative z-10 flex items-center gap-2 ${activeTab === tab.id ? 'text-text-primary font-bold' : 'text-text-muted hover:text-text-primary font-medium'}`}>
                  <tab.icon className="w-4 h-4" />
                  <span className="hidden lg:inline">{tab.label}</span>
                </span>
              </button>
            ))}
          </div>
        </motion.div>

        {/* Right Side: Utils */}
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="flex items-center gap-4 bg-glass border border-border p-3 rounded-2xl backdrop-blur-3xl shadow-lg transition-colors duration-500"
        >
          {isAuthenticated && (
            <button 
              onClick={handleLogout}
              className="text-xs font-bold text-text-muted hover:text-red-400 transition-colors"
            >
              Logout
            </button>
          )}
          
          <div className="relative">
            <select 
              value={currency.code}
              onChange={(e) => setCurrency(CURRENCIES.find(c => c.code === e.target.value))}
              className="bg-transparent text-text-primary text-sm font-medium focus:outline-none cursor-pointer appearance-none pl-3 pr-8 py-1 rounded-lg hover:bg-glass-hover transition-colors"
            >
              {CURRENCIES.map(c => (
                <option key={c.code} value={c.code} className="bg-bg-card">{c.code} ({c.symbol})</option>
              ))}
            </select>
          </div>

          <div className="w-px h-5 bg-border mx-1"></div>

          <div className="flex gap-1">
            <button 
              onClick={() => setTheme('light')}
              title="Light Mode"
              className={`p-2 rounded-xl transition-colors ${theme === 'light' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}`}
            >
              <Sun className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setTheme('night')}
              title="Night Mode"
              className={`p-2 rounded-xl transition-colors ${theme === 'night' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}`}
            >
              <Moon className="w-4 h-4" />
            </button>
            <button 
              onClick={() => setTheme('dark')}
              title="Dark Mode"
              className={`p-2 rounded-xl transition-colors ${theme === 'dark' ? 'bg-glass-hover text-text-primary shadow-sm' : 'text-text-muted hover:text-text-primary hover:bg-glass-hover'}`}
            >
              <Monitor className="w-4 h-4" />
            </button>
          </div>
        </motion.div>
      </nav>


      <main className="pt-32 pb-20 max-w-[1200px] mx-auto px-4 sm:px-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            {renderTab()}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}

export default App;
