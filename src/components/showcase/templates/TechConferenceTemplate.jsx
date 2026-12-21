import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  Clock,
  MapPin,
  Users,
  Ticket,
  Search,
  CheckCircle,
  X,
  ChevronRight,
  Bookmark,
  Sparkles,
  QrCode,
  Check,
  Building,
  Mic,
  Zap,
  Globe
} from 'lucide-react';

const DEFAULT_IMAGE_FALLBACK =
  'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80&auto=format&fit=crop';

export default function TechConferenceTemplate({ onClose, theme }) {
  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_IMAGE_FALLBACK;
  };

  // State Management
  const [activeDayTab, setActiveDayTab] = useState('day1'); // day1 | day2 | day3
  const [selectedTrack, setSelectedTrack] = useState('All');
  const [speakerSearchQuery, setSpeakerSearchQuery] = useState('');
  const [selectedSpeakerModal, setSelectedSpeakerModal] = useState(null);
  const [bookmarkedSessions, setBookmarkedSessions] = useState([]);

  // Ticket Checkout Modal State
  const [isTicketModalOpen, setIsTicketModalOpen] = useState(false);
  const [selectedTier, setSelectedTier] = useState('dev'); // virtual | dev | vip
  const [ticketQuantity, setTicketQuantity] = useState(1);
  const [includeWorkshop, setIncludeWorkshop] = useState(false);
  const [includeGala, setIncludeGala] = useState(false);
  const [attendeeName, setAttendeeName] = useState('');
  const [attendeeEmail, setAttendeeEmail] = useState('');
  const [checkoutStep, setCheckoutStep] = useState(1); // 1: tier select -> 2: pass preview

  // Simulated Countdown Timer
  const [timeLeft, setTimeLeft] = useState({ days: 64, hours: 14, minutes: 22, seconds: 48 });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        return { ...prev, seconds: 59, minutes: prev.minutes - 1 };
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Speakers List
  const speakers = [
    {
      id: 1,
      name: 'Alex Rivera',
      title: 'VP of AI Systems',
      company: 'OpenAI Labs',
      bio: 'Leading large-scale distributed neural training frameworks and context extension algorithms.',
      talk: 'Scaling Next-Gen MoE Models for Real-Time Inference',
      avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&q=80&auto=format&fit=crop'
    },
    {
      id: 2,
      name: 'Dr. Sophia Chen',
      title: 'Head of Web Standards',
      company: 'Vercel Architecture',
      bio: 'Architecting ultra-fast edge server components and WebAssembly runtimes.',
      talk: 'The Future of High-Speed Server-Driven UI Systems',
      avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&q=80&auto=format&fit=crop'
    },
    {
      id: 3,
      name: 'Marcus Thorne',
      title: 'Principal Cloud Security Architect',
      company: 'AWS Cyber Guard',
      bio: 'Pioneer in zero-trust mesh isolation and automated threat mitigation at hyperscale.',
      talk: 'Zero-Trust Cloud Mesh: Securing 1M Pods simultaneously',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80&auto=format&fit=crop'
    },
    {
      id: 4,
      name: 'Elena Rostova',
      title: 'Quantum ML Fellow',
      company: 'Google DeepMind',
      bio: 'Exploring quantum tensor networks and hybrid neural algorithms for chemistry optimization.',
      talk: 'Quantum Neural Networks: Hype vs Production Reality',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&q=80&auto=format&fit=crop'
    }
  ];

  const filteredSpeakers = useMemo(() => {
    if (!speakerSearchQuery) return speakers;
    return speakers.filter(
      (s) =>
        s.name.toLowerCase().includes(speakerSearchQuery.toLowerCase()) ||
        s.company.toLowerCase().includes(speakerSearchQuery.toLowerCase()) ||
        s.talk.toLowerCase().includes(speakerSearchQuery.toLowerCase())
    );
  }, [speakerSearchQuery]);

  // Schedule Agenda Sessions
  const scheduleData = {
    day1: [
      {
        id: 's1',
        time: '09:00 AM - 10:15 AM',
        title: 'Keynote: The Horizon of Autonomous Engineering',
        speaker: 'Alex Rivera (OpenAI Labs)',
        room: 'Main Keynote Stage A',
        track: 'Keynote'
      },
      {
        id: 's2',
        time: '10:45 AM - 12:00 PM',
        title: 'Building Sub-10ms Vector Search Architectures',
        speaker: 'Dr. Sophia Chen (Vercel)',
        room: 'Track 1: AI Systems',
        track: 'AI'
      },
      {
        id: 's3',
        time: '01:30 PM - 03:00 PM',
        title: 'High-Performance React & WebAssembly Integrations',
        speaker: 'Marcus Thorne (AWS Cyber)',
        room: 'Track 2: Frontend',
        track: 'Frontend'
      }
    ],
    day2: [
      {
        id: 's4',
        time: '09:30 AM - 11:00 AM',
        title: 'Zero-Trust Microsegmentation for K8s Clusters',
        speaker: 'Marcus Thorne (AWS Cyber)',
        room: 'Track 3: Cloud & Security',
        track: 'Cloud'
      },
      {
        id: 's5',
        time: '11:30 AM - 01:00 PM',
        title: 'Quantum ML Frameworks in Production',
        speaker: 'Elena Rostova (Google)',
        room: 'Track 1: AI Systems',
        track: 'AI'
      }
    ],
    day3: [
      {
        id: 's6',
        time: '10:00 AM - 12:00 PM',
        title: 'Grand Developer Roundtable & Hackathon Finale',
        speaker: 'All Keynote Speakers',
        room: 'Main Keynote Stage A',
        track: 'Keynote'
      }
    ]
  };

  const currentSessions = useMemo(() => {
    const daySessions = scheduleData[activeDayTab] || [];
    if (selectedTrack === 'All') return daySessions;
    return daySessions.filter((s) => s.track === selectedTrack);
  }, [activeDayTab, selectedTrack]);

  const toggleBookmark = (sessionId) => {
    setBookmarkedSessions((prev) =>
      prev.includes(sessionId) ? prev.filter((id) => id !== sessionId) : [...prev, sessionId]
    );
  };

  // Pricing Calculation
  const totalPrice = useMemo(() => {
    let base = selectedTier === 'vip' ? 1299 : selectedTier === 'dev' ? 599 : 149;
    if (includeWorkshop) base += 199;
    if (includeGala) base += 149;
    return base * ticketQuantity;
  }, [selectedTier, includeWorkshop, includeGala, ticketQuantity]);

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative bg-[#090a12]"
      style={{
        backgroundColor: 'var(--bg, #090a12)',
        color: 'var(--text, #f8fafc)'
      }}
    >
      {/* Top Summit Bar */}
      <div className="bg-gradient-to-r from-violet-950 via-slate-900 to-cyan-950 border-b border-violet-500/20 px-4 py-2 text-xs flex flex-wrap items-center justify-between gap-2 font-mono">
        <div className="flex items-center gap-4 text-slate-300">
          <span className="flex items-center gap-1.5 text-violet-400 font-bold">
            <Calendar className="w-4 h-4 text-cyan-400" /> Oct 14-16, 2026
          </span>
          <span className="hidden sm:inline">|</span>
          <span className="flex items-center gap-1 text-slate-300">
            <MapPin className="w-4 h-4 text-rose-400" /> Moscone Center, San Francisco & Online
          </span>
        </div>

        {/* Live Countdown Ticker */}
        <div className="flex items-center gap-3 bg-black/40 px-3 py-1 rounded-lg border border-white/10 text-cyan-400 font-bold">
          <span>Starts In:</span>
          <span>{timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s</span>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-[#090a12]/85 border-b border-white/10 px-4 lg:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-violet-600/20 border border-violet-500/30 flex items-center justify-center text-violet-400 shadow-[0_0_20px_rgba(139,92,246,0.3)]">
            <Mic className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
              DEVSUMMIT <span className="text-xs px-2 py-0.5 rounded bg-violet-500/20 text-violet-300 font-mono">2026</span>
            </h1>
            <p className="text-[11px] text-slate-400">Global AI & Systems Developer Conference</p>
          </div>
        </div>

        <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-slate-300">
          <a href="#agenda" className="hover:text-violet-400 transition">Schedule Agenda</a>
          <a href="#speakers" className="hover:text-violet-400 transition">Speakers</a>
          <a href="#tickets" className="hover:text-violet-400 transition">Tickets</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsTicketModalOpen(true)}
            className="px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-bold text-xs shadow-lg shadow-violet-600/30 transition flex items-center gap-2"
          >
            <Ticket className="w-4 h-4" /> Get Summit Pass
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white border border-white/10 transition"
              title="Close Template"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-16 lg:py-24 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 z-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=1200&q=80&auto=format&fit=crop"
            onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
            alt="Conference Stage"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 lg:px-8 text-center space-y-6">
          <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-violet-500/10 border border-violet-500/30 text-violet-300 text-xs font-mono">
            <Sparkles className="w-4 h-4 text-cyan-400" /> The Premier Developer Gathering of 2026
          </span>

          <h2 className="text-4xl sm:text-6xl font-black text-white leading-tight max-w-4xl mx-auto">
            Shape the Future of AI, Distributed Systems & Edge Cloud
          </h2>

          <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto">
            Join 2,500+ senior engineers, architects, and founders for 3 days of deep technical keynotes, workshops, and high-impact networking.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
            <button
              onClick={() => setIsTicketModalOpen(true)}
              className="px-8 py-3.5 rounded-xl bg-violet-600 hover:bg-violet-500 text-white font-extrabold text-sm shadow-xl shadow-violet-600/30 transition flex items-center gap-2"
            >
              Register Pass Now <ChevronRight className="w-4 h-4" />
            </button>
            <a
              href="#agenda"
              className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/10 transition"
            >
              View Full 3-Day Agenda
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto pt-8 border-t border-white/10 text-left font-mono">
            <div>
              <div className="text-2xl font-black text-white">50+</div>
              <div className="text-xs text-slate-400">Keynote Speakers</div>
            </div>
            <div>
              <div className="text-2xl font-black text-violet-400">3 Tracks</div>
              <div className="text-xs text-slate-400">AI, Frontend & Cloud</div>
            </div>
            <div>
              <div className="text-2xl font-black text-cyan-400">2,500+</div>
              <div className="text-xs text-slate-400">Global Attendees</div>
            </div>
            <div>
              <div className="text-2xl font-black text-emerald-400">40+</div>
              <div className="text-xs text-slate-400">Hands-on Workshops</div>
            </div>
          </div>
        </div>
      </section>

      {/* Schedule Agenda Section */}
      <section id="agenda" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="text-xs font-mono font-bold text-violet-400 tracking-wider uppercase">
            Curated Agenda
          </span>
          <h2 className="text-3xl font-black text-white">Multi-Track Conference Schedule</h2>
        </div>

        {/* Day Selector Tabs */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex p-1.5 rounded-2xl bg-slate-900 border border-white/10">
            {[
              { id: 'day1', label: 'Day 1: AI & ML Systems' },
              { id: 'day2', label: 'Day 2: Web & Security' },
              { id: 'day3', label: 'Day 3: Keynote & Finale' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveDayTab(tab.id)}
                className={`px-5 py-2.5 rounded-xl text-xs font-bold transition ${
                  activeDayTab === tab.id
                    ? 'bg-violet-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Track Filter Pills */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {['All', 'Keynote', 'AI', 'Frontend', 'Cloud'].map((track) => (
            <button
              key={track}
              onClick={() => setSelectedTrack(track)}
              className={`px-3 py-1 rounded-lg text-xs font-mono transition ${
                selectedTrack === track
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/40 font-bold'
                  : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
              }`}
            >
              {track === 'All' ? 'All Tracks' : `${track} Track`}
            </button>
          ))}
        </div>

        {/* Sessions List */}
        <div className="space-y-4 max-w-4xl mx-auto">
          {currentSessions.map((session) => {
            const isBookmarked = bookmarkedSessions.includes(session.id);
            return (
              <div
                key={session.id}
                className="p-5 rounded-2xl border border-white/10 bg-slate-900/50 hover:border-violet-500/40 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                    <span className="flex items-center gap-1 text-cyan-400 font-bold">
                      <Clock className="w-3.5 h-3.5" /> {session.time}
                    </span>
                    <span>•</span>
                    <span>{session.room}</span>
                  </div>

                  <h3 className="text-lg font-bold text-white">{session.title}</h3>
                  <div className="text-xs text-violet-300 font-mono flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-violet-400" /> {session.speaker}
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="px-2.5 py-1 rounded bg-violet-500/20 border border-violet-500/30 text-violet-300 text-[11px] font-mono font-bold">
                    {session.track}
                  </span>
                  <button
                    onClick={() => toggleBookmark(session.id)}
                    className={`p-2 rounded-xl border text-xs transition ${
                      isBookmarked
                        ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                        : 'bg-white/5 text-slate-400 border-white/10 hover:text-white'
                    }`}
                    title={isBookmarked ? 'Bookmarked' : 'Add to Schedule'}
                  >
                    <Bookmark className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Speakers Lineup Section */}
      <section id="speakers" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-2">
            <span className="text-xs font-mono font-bold text-violet-400 tracking-wider uppercase">
              Visionary Leaders
            </span>
            <h2 className="text-3xl font-black text-white">2026 Keynote Speaker Lineup</h2>
          </div>

          {/* Search Speaker Bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={speakerSearchQuery}
              onChange={(e) => setSpeakerSearchQuery(e.target.value)}
              placeholder="Search speaker or company..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-900 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500 font-mono"
            />
          </div>
        </div>

        {/* Speaker Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredSpeakers.map((sp) => (
            <div
              key={sp.id}
              onClick={() => setSelectedSpeakerModal(sp)}
              className="p-5 rounded-2xl border border-white/10 bg-slate-900/50 hover:border-violet-500/40 transition cursor-pointer text-center space-y-4 group"
            >
              <img
                src={sp.avatar}
                onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
                alt={sp.name}
                className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-violet-500/40 group-hover:scale-105 transition"
              />
              <div>
                <h3 className="text-base font-bold text-white group-hover:text-violet-400 transition">{sp.name}</h3>
                <p className="text-xs text-cyan-400 font-mono">{sp.title}</p>
                <p className="text-[11px] text-slate-400">{sp.company}</p>
              </div>

              <div className="p-2.5 bg-black/40 rounded-xl text-[11px] text-slate-300 font-mono italic truncate">
                "{sp.talk}"
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Ticket Tier Pricing & Selector */}
      <section id="tickets" className="max-w-7xl mx-auto px-4 lg:px-8 py-16">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <span className="text-xs font-mono font-bold text-violet-400 tracking-wider uppercase">
            Pass Options
          </span>
          <h2 className="text-3xl font-black text-white">Select Your DevSummit Ticket Tier</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            {
              id: 'virtual',
              name: 'Virtual Pass',
              price: 149,
              desc: 'Livestream access for global remote attendees.',
              features: ['All 3-Day Livestreams', 'Recorded Talks On-Demand', 'Virtual Networking Hub', 'Digital Swag Bag']
            },
            {
              id: 'dev',
              popular: true,
              name: 'Developer Pass',
              price: 599,
              desc: 'Full in-person access to San Francisco summit.',
              features: ['All 3-Day Moscone Center Access', 'Exhibit Hall & Demo Stages', 'Official Summit Hoodie & Bag', 'Catered Lunch & Coffee', 'Recorded Talks On-Demand']
            },
            {
              id: 'vip',
              name: 'VIP All-Access',
              price: 1299,
              desc: 'Premium VIP experience with speaker access.',
              features: ['Front Row Keynote Seating', 'VIP Speaker Lounge Access', 'Exclusive Executive Gala Dinner', '1-on-1 Speaker Roundtable', 'Hands-on AI Workshop Included']
            }
          ].map((tier) => (
            <div
              key={tier.id}
              className={`rounded-2xl p-6 border transition flex flex-col justify-between relative ${
                tier.popular
                  ? 'border-violet-500 bg-violet-950/20 shadow-2xl shadow-violet-500/10'
                  : 'border-white/10 bg-slate-900/40'
              }`}
            >
              {tier.popular && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-violet-600 text-white text-[10px] font-black uppercase">
                  Most Popular
                </span>
              )}

              <div className="space-y-4">
                <h3 className="text-xl font-bold text-white">{tier.name}</h3>
                <p className="text-xs text-slate-400">{tier.desc}</p>

                <div className="py-2 border-y border-white/10">
                  <span className="text-3xl font-black text-white font-mono">${tier.price}</span>
                </div>

                <ul className="space-y-2.5 text-xs text-slate-300">
                  {tier.features.map((feat, fIdx) => (
                    <li key={fIdx} className="flex items-center gap-2">
                      <Check className="w-4 h-4 text-violet-400 shrink-0" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                onClick={() => {
                  setSelectedTier(tier.id);
                  setIsTicketModalOpen(true);
                }}
                className={`mt-6 w-full py-3 rounded-xl font-bold text-xs transition ${
                  tier.popular
                    ? 'bg-violet-600 hover:bg-violet-500 text-white shadow-lg'
                    : 'bg-white/10 hover:bg-white/20 text-white'
                }`}
              >
                Register {tier.name}
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Speaker Detail Modal */}
      {selectedSpeakerModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-violet-500/40 w-full max-w-md rounded-2xl shadow-2xl p-6 relative space-y-4 text-center">
            <button
              onClick={() => setSelectedSpeakerModal(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <img
              src={selectedSpeakerModal.avatar}
              onError={(e) => handleImageError(e, DEFAULT_IMAGE_FALLBACK)}
              alt={selectedSpeakerModal.name}
              className="w-20 h-20 rounded-full object-cover mx-auto border-2 border-violet-500"
            />

            <div>
              <h3 className="text-xl font-bold text-white">{selectedSpeakerModal.name}</h3>
              <p className="text-xs text-cyan-400 font-mono">{selectedSpeakerModal.title} @ {selectedSpeakerModal.company}</p>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">{selectedSpeakerModal.bio}</p>

            <div className="p-3 bg-black/60 rounded-xl border border-white/10 text-xs text-left font-mono space-y-1">
              <span className="text-slate-500 font-bold">Keynote Topic:</span>
              <div className="text-violet-300 font-bold">{selectedSpeakerModal.talk}</div>
            </div>

            <button
              onClick={() => setSelectedSpeakerModal(null)}
              className="w-full py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Ticket Checkout Modal */}
      {isTicketModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="bg-slate-900 border border-violet-500/40 w-full max-w-lg rounded-2xl shadow-2xl p-6 relative space-y-4">
            <button
              onClick={() => {
                setIsTicketModalOpen(false);
                setCheckoutStep(1);
              }}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {checkoutStep === 1 ? (
              <>
                <div className="flex items-center gap-2 text-violet-400 font-mono text-xs font-bold">
                  <Ticket className="w-4 h-4" /> SUMMIT REGISTRATION
                </div>
                <h3 className="text-xl font-black text-white">Configure Your DevSummit Pass</h3>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Select Tier:</label>
                    <select
                      value={selectedTier}
                      onChange={(e) => setSelectedTier(e.target.value)}
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white font-mono focus:outline-none focus:border-violet-500"
                    >
                      <option value="virtual">Virtual Pass ($149)</option>
                      <option value="dev">Developer Pass ($599)</option>
                      <option value="vip">VIP All-Access Pass ($1,299)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-mono text-slate-300 mb-1">Attendee Full Name:</label>
                    <input
                      type="text"
                      value={attendeeName}
                      onChange={(e) => setAttendeeName(e.target.value)}
                      placeholder="Jane Doe"
                      className="w-full p-2.5 rounded-xl bg-black/60 border border-white/10 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-violet-500"
                    />
                  </div>

                  {/* Add-ons */}
                  <div className="space-y-2 pt-2 border-t border-white/10">
                    <label className="block text-xs font-mono text-slate-300">Optional Add-ons:</label>
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeWorkshop}
                        onChange={(e) => setIncludeWorkshop(e.target.checked)}
                        className="accent-violet-500"
                      />
                      <span>Hands-on AI Workshop (+$199)</span>
                    </label>
                    <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={includeGala}
                        onChange={(e) => setIncludeGala(e.target.checked)}
                        className="accent-violet-500"
                      />
                      <span>VIP Gala After-Party Ticket (+$149)</span>
                    </label>
                  </div>

                  <div className="p-3 bg-black/60 rounded-xl border border-violet-500/30 flex justify-between items-center text-xs font-mono">
                    <span className="text-slate-400">Total Price:</span>
                    <span className="text-xl font-black text-cyan-400">${totalPrice}</span>
                  </div>
                </div>

                <button
                  disabled={!attendeeName}
                  onClick={() => setCheckoutStep(2)}
                  className="w-full py-3 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-50 text-white font-bold text-xs shadow-lg"
                >
                  Generate Digital Ticket Badge &rarr;
                </button>
              </>
            ) : (
              <div className="text-center py-4 space-y-4">
                <div className="p-4 rounded-2xl bg-black border border-violet-500/40 text-left space-y-3 relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="text-xs font-mono font-bold text-violet-400">DEVSUMMIT 2026 BADGE</span>
                    <QrCode className="w-6 h-6 text-cyan-400" />
                  </div>
                  <div>
                    <div className="text-lg font-black text-white">{attendeeName}</div>
                    <div className="text-xs text-slate-400 uppercase font-mono font-bold">{selectedTier} PASS</div>
                  </div>
                  <div className="text-[10px] font-mono text-slate-500">
                    ID: DS26-#{Math.floor(100000 + Math.random() * 900000)} • Moscone Center
                  </div>
                </div>

                <button
                  onClick={() => {
                    setIsTicketModalOpen(false);
                    setCheckoutStep(1);
                  }}
                  className="w-full py-2.5 rounded-xl bg-violet-600 text-white font-bold text-xs"
                >
                  Done & Close Badge
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4 lg:px-8 bg-black/40 text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Mic className="w-5 h-5 text-violet-400" />
            <span className="font-bold text-white">DEVSUMMIT 2026 Conference</span>
          </div>
          <div>&copy; 2026 DevSummit Events Inc. All Rights Reserved.</div>
        </div>
      </footer>
    </div>
  );
}
