import React, { useState } from 'react';
import { 
  Copy, 
  Link as LinkIcon, 
  MapPin, 
  CalendarDays, 
  ExternalLink, 
  Globe, 
  CheckCircle2, 
  Share2,
  Sparkles,
  Heart,
  QrCode,
  Eye,
  MessageCircle,
  Send,
  Bookmark,
  Check,
  Award,
  Layers,
  ArrowRight,
  X,
  Smartphone,
  Download,
  Image as ImageIcon
} from 'lucide-react';

const MOCK_SHARED_DATA = {
  id: "trip-paris-swiss-2026",
  title: "10-Day Grand European Odyssey: Paris, Lyon & Swiss Alps",
  author: "Alex Wanderlust",
  authorAvatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&h=150&q=80",
  authorBadge: "Verified Luxury Explorer",
  duration: "10 Days • 3 Countries",
  dates: "Autumn 2026",
  destinations: ["Paris, France", "Lyon, France", "Geneva & Chamonix, Switzerland"],
  coverImage: "https://images.unsplash.com/photo-1499856871958-5b9627545d1a?auto=format&fit=crop&w=1400&q=80",
  shareUrl: "https://globetrotter.app/share/eu-odyssey-9842",
  likesCount: 1420,
  savesCount: 890,
  highlights: [
    { title: "VIP Mona Lisa Tour", tag: "Culture", image: "https://images.unsplash.com/photo-1544085311-11a028465b03?auto=format&fit=crop&w=300&q=80" },
    { title: "Mont Blanc Cable Car", tag: "Alpine View", image: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=300&q=80" },
    { title: "Bouchon Gastronomy", tag: "Michelin Food", image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=300&q=80" },
  ],
  days: [
    {
      id: "day1",
      day: "Day 1",
      date: "Sep 12, 2026",
      city: "Paris, France",
      heroPhoto: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
      description: "Grand arrival in the City of Lights, luxury suite check-in, and exclusive evening dinner.",
      activities: [
        { time: "10:00 AM", title: "Touchdown at CDG Airport & VIP Chauffeur Transfer", type: "Transport", tag: "Private Car" },
        { time: "12:30 PM", title: "Check-in at Le Meurice Luxury Palace Suite", type: "Stay", tag: "5-Star Palace" },
        { time: "03:00 PM", title: "Louvre Museum Private Curator Tour", type: "Activity", tag: "Skip-the-Line" },
        { time: "07:30 PM", title: "Dinner at L'Avenue on Avenue Montaigne", type: "Dining", tag: "Gastronomy" },
      ]
    },
    {
      id: "day2",
      day: "Day 2",
      date: "Sep 13, 2026",
      city: "Paris, France",
      heroPhoto: "https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?auto=format&fit=crop&w=600&q=80",
      description: "Iconic architecture, Eiffel Tower champagne summit, and romantic Seine sunset cruise.",
      activities: [
        { time: "09:00 AM", title: "Eiffel Tower Summit Champagne Experience", type: "Activity", tag: "Panoramic" },
        { time: "01:00 PM", title: "Gourmet Lunch Cruise along the Seine", type: "Dining", tag: "Cruise" },
        { time: "04:30 PM", title: "Montmartre Artist Village & Sacré-Cœur Walking Discovery", type: "Activity", tag: "Scenic" },
      ]
    },
    {
      id: "day3",
      day: "Day 3",
      date: "Sep 14, 2026",
      city: "Lyon, France",
      heroPhoto: "https://images.unsplash.com/photo-1524397058842-76b40a9a75c1?auto=format&fit=crop&w=600&q=80",
      description: "High-speed rail journey to the culinary capital of France and historic Old Town exploration.",
      activities: [
        { time: "08:30 AM", title: "TGV Lyria First Class Express Train to Lyon", type: "Transport", tag: "High Speed Rail" },
        { time: "11:30 AM", title: "Check-in at Villa Florentine Hilltop Hotel", type: "Stay", tag: "Old Lyon View" },
        { time: "01:30 PM", title: "Multi-Course Traditional Bouchon Lyonnais Lunch", type: "Dining", tag: "Local Food" },
        { time: "05:00 PM", title: "Secret Traboules Passageways Guided Walk", type: "Activity", tag: "Hidden Gem" },
      ]
    }
  ]
};

export default function SharedItineraryScreen({ formatMoney }) {
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showCopyTripModal, setShowCopyTripModal] = useState(false);
  const [showStoryCardModal, setShowStoryCardModal] = useState(false);
  const [selectedCityFilter, setSelectedCityFilter] = useState('All');

  const handleCopyLink = () => {
    navigator.clipboard.writeText(MOCK_SHARED_DATA.shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const filteredDays = selectedCityFilter === 'All'
    ? MOCK_SHARED_DATA.days
    : MOCK_SHARED_DATA.days.filter(d => d.city.includes(selectedCityFilter));

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Top Read-Only Glow Badge Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-accent/20 via-bg-card to-bg-card text-white p-3.5 px-6 shadow-lg shadow-accent/20/20 flex items-center justify-between">
        <div className="flex items-center gap-2.5 text-xs font-black uppercase tracking-wider">
          <Globe className="w-4 h-4 animate-spin-slow" />
          <span>Shared Itinerary — Read-Only Mode</span>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Live Public Access Token Verified</span>
        </div>
      </div>

      {/* Hero Showcase Card */}
      <div className="rounded-3xl bg-bg-card border border-border shadow-2xl overflow-hidden backdrop-blur-3xl shadow-xl">
        
        {/* Cover Photo Backdrop */}
        <div 
          className="h-80 sm:h-96 w-full bg-cover bg-center relative"
          style={{ backgroundImage: `url(${MOCK_SHARED_DATA.coverImage})` }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-black/20" />
          
          {/* Top floating pill badges */}
          <div className="absolute top-6 left-6 right-6 flex items-center justify-between">
            <span className="px-4 py-1.5 rounded-full text-xs font-extrabold bg-bg-card/20 hover:bg-bg-card/30 text-white backdrop-blur-md border border-border">
              {MOCK_SHARED_DATA.duration}
            </span>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowStoryCardModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full backdrop-blur-md border border-border bg-black/30 hover:bg-black/50 text-white text-xs font-bold transition-all"
                title="Generate Social Story Poster"
              >
                <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
                <span>Story Poster</span>
              </button>

              <button
                onClick={() => setLiked(!liked)}
                className={`p-2.5 rounded-full backdrop-blur-md border transition-all ${
                  liked 
                    ? 'bg-rose-500 text-white border-rose-400 scale-110' 
                    : 'bg-black/30 text-white border-border hover:bg-black/50'
                }`}
                title="Like Itinerary"
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-white' : ''}`} />
              </button>

              <button
                onClick={() => setSaved(!saved)}
                className={`p-2.5 rounded-full backdrop-blur-md border transition-all ${
                  saved 
                    ? 'bg-amber-500 text-white border-amber-400 scale-110' 
                    : 'bg-black/30 text-white border-border hover:bg-black/50'
                }`}
                title="Save to Wishlist"
              >
                <Bookmark className={`w-4 h-4 ${saved ? 'fill-white' : ''}`} />
              </button>
            </div>
          </div>

          {/* Bottom Title & Author HUD */}
          <div className="absolute bottom-6 left-6 right-6 text-white">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <img
                    src={MOCK_SHARED_DATA.authorAvatar}
                    alt={MOCK_SHARED_DATA.author}
                    className="w-7 h-7 rounded-full border-2 border-border object-cover"
                  />
                  <span className="text-xs font-bold text-text-muted">Curated by {MOCK_SHARED_DATA.author}</span>
                  <span className="px-2 py-0.5 rounded-full bg-accent text-[10px] font-extrabold uppercase tracking-wider">
                    <Award className="w-2.5 h-2.5 inline mr-1" />
                    {MOCK_SHARED_DATA.authorBadge}
                  </span>
                </div>

                <h1 className="text-2xl sm:text-4xl font-black tracking-tight leading-tight max-w-2xl">
                  {MOCK_SHARED_DATA.title}
                </h1>

                <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted font-medium mt-2">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-rose-400" />
                    {MOCK_SHARED_DATA.destinations.join(" ➔ ")}
                  </span>
                  <span>•</span>
                  <span>{MOCK_SHARED_DATA.likesCount + (liked ? 1 : 0)} travelers liked this</span>
                </div>
              </div>

              {/* PRIMARY ACTION: Copy This Trip */}
              <button
                onClick={() => setShowCopyTripModal(true)}
                className="flex items-center justify-center gap-2 px-8 py-4 bg-bg-card hover:bg-glass text-text-muted rounded-2xl font-black text-sm shadow-2xl hover:scale-105 active:scale-95 transition-all shrink-0"
              >
                <Copy className="w-4 h-4 text-accent" />
                <span>Copy This Trip</span>
              </button>
            </div>
          </div>
        </div>

        {/* Social Sharing & URL Actions Bar */}
        <div className="p-5 sm:p-6 bg-glass/60 border-t border-border/80 dark:border-border flex flex-col md:flex-row items-center justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <span className="text-xs font-bold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
              <Share2 className="w-4 h-4 text-accent" /> Share Plan:
            </span>
            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/?text=${encodeURIComponent('Check out this amazing Europe itinerary on GlobeTrotter: ' + MOCK_SHARED_DATA.shareUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-bg-card hover:bg-glass-hover text-accent shadow-sm border border-border transition-colors"
                title="Share via WhatsApp"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <a
                href={`https://twitter.com/intent/tweet?text=${encodeURIComponent('Exploring Europe with @GlobeTrotter: ' + MOCK_SHARED_DATA.shareUrl)}`}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-bg-card hover:bg-glass-hover text-accent shadow-sm border border-border transition-colors"
                title="Share via X/Twitter"
              >
                <MessageCircle className="w-4 h-4" />
              </a>
              <button
                onClick={() => setShowQrModal(true)}
                className="p-2.5 rounded-xl bg-bg-card hover:bg-accent text-accent shadow-sm border border-border transition-colors"
                title="Show QR Code"
              >
                <QrCode className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Copyable Share URL */}
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="flex-1 md:w-80 flex items-center px-4 py-2.5 rounded-2xl bg-bg-card border border-border/80 dark:border-border text-xs text-text-primary font-mono truncate shadow-inner">
              <LinkIcon className="w-3.5 h-3.5 text-text-muted mr-2 shrink-0" />
              <span className="truncate">{MOCK_SHARED_DATA.shareUrl}</span>
            </div>
            <button
              onClick={handleCopyLink}
              className={`px-5 py-2.5 rounded-2xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 shadow-sm ${
                copied
                  ? 'bg-emerald-600 text-white'
                  : 'bg-text-primary text-bg-main hover:opacity-90'
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Link Copied!' : 'Copy Link'}</span>
            </button>
          </div>

        </div>
      </div>

      {/* Curator Highlights Showcase */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-text-primary flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Curator's Top Highlights
          </h2>
          <span className="text-xs text-text-muted font-semibold">Handpicked by Alex</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {MOCK_SHARED_DATA.highlights.map((h, i) => (
            <div
              key={i}
              className="group relative rounded-2xl overflow-hidden h-40 border border-border/80 dark:border-border shadow-md"
            >
              <img
                src={h.image}
                alt={h.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/30 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <span className="px-2 py-0.5 rounded-md bg-bg-card/20 backdrop-blur-md text-[10px] font-extrabold uppercase">
                  {h.tag}
                </span>
                <h4 className="text-sm font-bold mt-1">{h.title}</h4>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Per-Day / Per-City Cards */}
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-black text-text-primary flex items-center gap-2">
              <CalendarDays className="w-6 h-6 text-accent" />
              Full Verified Itinerary
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Read-only view • Every stop, transit connection, and verified restaurant.
            </p>
          </div>

          {/* City Filter buttons */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['All', 'Paris', 'Lyon', 'Geneva'].map(city => (
              <button
                key={city}
                onClick={() => setSelectedCityFilter(city)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  selectedCityFilter === city
                    ? 'bg-accent text-white shadow-sm'
                    : 'bg-bg-card text-text-primary border border-border'
                }`}
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Day Cards Loop */}
        <div className="space-y-6">
          {filteredDays.map((day) => (
            <div
              key={day.id}
              className="rounded-3xl bg-bg-card border border-border shadow-xl overflow-hidden backdrop-blur-3xl shadow-xl"
            >
              {/* Day Header with photo */}
              <div className="p-6 border-b border-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <img
                    src={day.heroPhoto}
                    alt={day.city}
                    className="w-14 h-14 rounded-2xl object-cover shadow-sm"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-lg bg-glass-hover text-accent font-extrabold text-xs">
                        {day.day}
                      </span>
                      <h3 className="text-xl font-black text-text-primary">{day.date}</h3>
                    </div>
                    <div className="text-xs text-text-muted font-semibold mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-accent" />
                      {day.city}
                    </div>
                  </div>
                </div>

                <div className="text-xs text-text-muted max-w-md sm:text-right">
                  {day.description}
                </div>
              </div>

              {/* Day Activities List */}
              <div className="divide-y divide-border">
                {day.activities.map((act, idx) => (
                  <div
                    key={idx}
                    className="p-5 px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-glass-hover transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-20 shrink-0 font-mono text-xs font-bold text-accent">
                        {act.time}
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-text-primary">
                          {act.title}
                        </h4>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-glass text-text-primary">
                        {act.type}
                      </span>
                      <span className="px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-wider bg-glass-hover text-accent">
                        {act.tag}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom CTA to Clone Trip */}
      <div className="p-10 rounded-3xl bg-gradient-to-tr from-bg-card to-bg-main text-white text-center shadow-2xl relative overflow-hidden">
        <div className="max-w-xl mx-auto space-y-4 relative z-10">
          <Sparkles className="w-8 h-8 text-amber-400 mx-auto animate-bounce" />
          <h3 className="text-3xl font-black">Want to customize this trip for yourself?</h3>
          <p className="text-xs text-accent leading-relaxed">
            Copying this itinerary will duplicate all stops, daily timelines, and estimated budgets into your personal GlobeTrotter workspace where you can freely edit dates, swap hotels, and invite friends.
          </p>
          <button
            onClick={() => setShowCopyTripModal(true)}
            className="inline-flex items-center gap-2 px-8 py-4 bg-bg-card hover:bg-accent text-text-muted rounded-2xl font-black text-sm shadow-xl transition-transform hover:scale-105"
          >
            <Copy className="w-4 h-4 text-accent" />
            <span>Duplicate & Plan My Trip</span>
          </button>
        </div>
      </div>

      {/* WOW FACTOR: INSTAGRAM / STORY POSTER GENERATOR MODAL */}
      {showStoryCardModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-glass/75 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-3xl bg-bg-card text-text-primary border border-border shadow-2xl p-6 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowStoryCardModal(false)}
              className="absolute top-5 right-5 p-2 rounded-full bg-bg-card/10 hover:bg-bg-card/20 text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="text-center mb-4">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-400">GlobeTrotter Travel Stories</span>
              <h3 className="text-lg font-black mt-0.5">Shareable Itinerary Card</h3>
            </div>

            {/* Poster Card Mockup */}
            <div className="aspect-[9/16] rounded-2xl overflow-hidden relative shadow-2xl border border-border bg-glass flex flex-col justify-between p-6">
              <img
                src={MOCK_SHARED_DATA.coverImage}
                alt="Story"
                className="absolute inset-0 w-full h-full object-cover opacity-40"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-black tracking-wider text-accent">GLOBETROTTER</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-bg-card/20 backdrop-blur-md">10 DAYS</span>
              </div>

              <div className="relative z-10 space-y-2">
                <h4 className="text-xl font-black leading-tight text-white">{MOCK_SHARED_DATA.title}</h4>
                <p className="text-[11px] text-text-muted">{MOCK_SHARED_DATA.destinations.join(" ➔ ")}</p>
                <div className="pt-2 flex items-center gap-3">
                  <div className="w-12 h-12 bg-bg-card rounded-xl flex items-center justify-center p-1">
                    <QrCode className="w-10 h-10 text-text-muted" />
                  </div>
                  <div className="text-[10px] text-text-muted">
                    <div>Curated by <strong>{MOCK_SHARED_DATA.author}</strong></div>
                    <div className="text-accent font-mono">Scan to clone trip</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={() => { alert("Story Card image exported to clipboard!"); setShowStoryCardModal(false); }}
                className="w-full py-3 rounded-xl bg-accent hover:bg-accent text-xs font-black text-white flex items-center justify-center gap-2 shadow-lg"
              >
                <Download className="w-4 h-4" /> Download Poster
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR CODE MODAL */}
      {showQrModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-glass/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-3xl bg-bg-card border border-border shadow-2xl p-7 text-center relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-glass-hover text-text-muted"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-xl font-black text-text-primary">Scan Mobile Share Link</h3>
            <p className="text-xs text-text-muted mt-1 mb-6">Open GlobeTrotter directly on any iOS or Android camera</p>

            <div className="w-48 h-48 mx-auto bg-glass rounded-2xl flex items-center justify-center border-2 border-border p-4">
              <QrCode className="w-36 h-36 text-accent" />
            </div>

            <div className="mt-6 text-xs text-text-muted font-mono">{MOCK_SHARED_DATA.shareUrl}</div>
          </div>
        </div>
      )}

      {/* COPY THIS TRIP CONFIRMATION MODAL */}
      {showCopyTripModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-glass/60 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-md rounded-3xl bg-bg-card border border-border shadow-2xl p-7 relative animate-in zoom-in-95 duration-200">
            <button
              onClick={() => setShowCopyTripModal(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-glass-hover text-text-muted"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-accent font-bold text-xs uppercase mb-1">
              <Sparkles className="w-4 h-4" /> Trip Duplicator
            </div>
            <h2 className="text-2xl font-black text-text-primary">Copy "{MOCK_SHARED_DATA.title}"</h2>
            <p className="text-xs text-text-muted mt-1 mb-6">
              This will create a new editable itinerary in your account with all 10 days of activities and pre-populated budget estimates.
            </p>

            <div className="space-y-4">
              <div>
                <label className="text-xs font-bold text-text-muted block mb-1">Your Trip Name</label>
                <input
                  type="text"
                  defaultValue="My Grand European Odyssey (Copy)"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-text-muted block mb-1">Choose New Departure Date</label>
                <input
                  type="date"
                  defaultValue="2026-09-12"
                  className="w-full px-4 py-2.5 rounded-xl border border-border bg-glass text-sm font-medium focus:ring-2 focus:ring-accent focus:outline-none"
                />
              </div>
            </div>

            <div className="pt-6 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowCopyTripModal(false)}
                className="px-5 py-2.5 rounded-xl text-sm font-bold text-text-primary hover:bg-glass"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  alert("Trip successfully cloned to your account! Navigating to Itinerary Builder...");
                  setShowCopyTripModal(false);
                }}
                className="px-6 py-2.5 rounded-xl bg-text-primary text-bg-main hover:opacity-90 text-sm font-bold shadow-lg shadow-accent/25"
              >
                Confirm & Create
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
