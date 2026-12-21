import React, { useState, useMemo } from 'react';
import {
  Palette,
  Sparkles,
  Zap,
  CheckCircle,
  ArrowUpRight,
  Calculator,
  X,
  Send,
  Globe,
  Award,
  TrendingUp,
  Layers,
  Play,
  Check,
  ChevronRight,
  MessageSquare,
  DollarSign,
  Clock,
  Briefcase
} from 'lucide-react';

const handleImageError = (e, fallbackSrc) => {
  e.target.onerror = null;
  e.target.src =
    fallbackSrc ||
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&q=80&auto=format&fit=crop';
};

const CASE_STUDIES = [
  {
    id: 'cs1',
    title: 'AURA Cybernetic Identity',
    category: 'Branding',
    client: 'AURA Robotics',
    year: '2025',
    impact: '+340% Conversion',
    awards: 'Awwwards Site of the Year 2025',
    image: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=1200&q=80&auto=format&fit=crop',
    challenge: 'AURA needed to redefine autonomous robotics from sterile industrial hardware into a human-centric luxury aesthetic.',
    solution: 'Engineered a generative brand system, 3D web experience, and tactile packaging identity.',
    deliverables: ['Generative Design System', '3D WebGL Platform', 'Motion Guidelines', 'Product Packaging']
  },
  {
    id: 'cs2',
    title: 'VOGUE Modular Packaging System',
    category: 'Branding',
    client: 'Vogue & Vertex',
    year: '2024',
    impact: '12M Impressions',
    awards: 'Red Dot Best of the Best',
    image: 'https://images.unsplash.com/photo-1626785774573-4b799315345d?w=1200&q=80&auto=format&fit=crop',
    challenge: 'Overhaul luxury streetwear packaging with 100% biodegradable materials while increasing premium appeal.',
    solution: 'Designed an embossed modular box system with conductive foil accents and unboxing AR trigger.',
    deliverables: ['Eco Packaging', 'AR Unboxing Experience', 'Global Brand Launch']
  },
  {
    id: 'cs3',
    title: 'NEO Dashboard & Design System',
    category: 'Web Design',
    client: 'Neo Digital Bank',
    year: '2025',
    impact: '$2.4B Volume',
    awards: 'FWA of the Month',
    image: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=1200&q=80&auto=format&fit=crop',
    challenge: 'Transform complex crypto asset telemetry into an intuitive micro-interaction web application.',
    solution: 'Created an ultra-fast React design system with real-time WebGL data visualizers.',
    deliverables: ['Design System', 'React App Architecture', 'Fintech UI Kit']
  },
  {
    id: 'cs4',
    title: 'HYPER Real-Time 3D Launch',
    category: '3D & Motion',
    client: 'HyperEV Motors',
    year: '2025',
    impact: '4.8M Video Views',
    awards: 'Clio Entertainment Gold',
    image: 'https://images.unsplash.com/photo-1542744094-3a3172720272?w=1200&q=80&auto=format&fit=crop',
    challenge: 'Generate global pre-order hype for an all-electric supercar without revealing physical prototypes.',
    solution: 'Produced a photorealistic 3D cinematic film and interactive configurator.',
    deliverables: ['Photoreal 3D Animation', 'Sound Design', 'Interactive Car Configurator']
  },
  {
    id: 'cs5',
    title: 'PULSE Global Rebrand Campaign',
    category: 'Campaigns',
    client: 'Pulse Fitness Inc.',
    year: '2024',
    impact: '+180k Subscribers',
    awards: 'Cannes Lions Bronze',
    image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200&q=80&auto=format&fit=crop',
    challenge: 'Unify 500+ physical fitness locations with a synchronized digital workout ecosystem campaign.',
    solution: 'Omnichannel visual campaign spanning billboards, mobile app UX, and influencer motion reels.',
    deliverables: ['Global Campaign', 'Mobile App UX', 'Social Content Engine']
  },
  {
    id: 'cs6',
    title: 'SYNTH AI Sound Engine',
    category: '3D & Motion',
    client: 'Synth Audio Corp',
    year: '2026',
    impact: '850k Downloads',
    awards: 'Webby Winner 2026',
    image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1200&q=80&auto=format&fit=crop',
    challenge: 'Explain complex spatial audio AI algorithms visually to non-technical music producers.',
    solution: 'Interactive browser audio-visualizer where users sculpt sound waves using 3D gestures.',
    deliverables: ['Interactive WebGL Canvas', 'Spatial Audio UX', 'Brand Storytelling']
  }
];

const CLIENT_LOGOS = [
  'TESLA', 'NIKE', 'SPOTIFY', 'SONY', 'APPLE', 'AIRBNB', 'RED BULL', 'NVIDIA'
];

export default function CreativeAgencyTemplate({ onClose }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [selectedCaseStudy, setSelectedCaseStudy] = useState(null);
  const [isEstimatorOpen, setIsEstimatorOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [estimatorSubmitted, setEstimatorSubmitted] = useState(false);

  // Estimator Form State
  const [estimatorState, setEstimatorState] = useState({
    services: ['Branding & Identity', 'Web Design'],
    timeline: 'Standard (6 Weeks)',
    budget: '$30k - $50k',
    clientEmail: '',
    clientName: '',
    projectNotes: ''
  });

  const categories = ['All', 'Branding', '3D & Motion', 'Web Design', 'Campaigns'];

  const filteredStudies = useMemo(() => {
    if (activeCategory === 'All') return CASE_STUDIES;
    return CASE_STUDIES.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const toggleServiceChoice = (service) => {
    setEstimatorState((prev) => {
      const exists = prev.services.includes(service);
      if (exists) {
        if (prev.services.length === 1) return prev; // Keep at least one
        return { ...prev, services: prev.services.filter((s) => s !== service) };
      } else {
        return { ...prev, services: [...prev.services, service] };
      }
    });
  };

  // Calculate estimated price range based on choices
  const calculatedEstimate = useMemo(() => {
    let base = prevServicesCost(estimatorState.services);
    if (estimatorState.timeline.includes('Rush')) base *= 1.3;
    return Math.round(base);
  }, [estimatorState]);

  function prevServicesCost(services) {
    let sum = 0;
    if (services.includes('Branding & Identity')) sum += 15000;
    if (services.includes('3D & Motion')) sum += 20000;
    if (services.includes('Web Design')) sum += 25000;
    if (services.includes('Campaigns')) sum += 18000;
    return sum;
  }

  const handleEstimatorSubmit = (e) => {
    e.preventDefault();
    setEstimatorSubmitted(true);
    setTimeout(() => {
      setEstimatorSubmitted(false);
      setIsEstimatorOpen(false);
    }, 2500);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 bg-[#0a0a0c] selection:bg-emerald-500/30 selection:text-emerald-200"
      style={{
        backgroundColor: 'var(--bg, #0a0a0c)',
        color: 'var(--text, #f1f5f9)'
      }}
    >
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0a0a0c]/85 border-b border-white/10 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500 text-slate-950 flex items-center justify-center font-extrabold text-xl shadow-lg shadow-emerald-500/20">
            K
          </div>
          <div>
            <span className="text-lg font-extrabold tracking-tight text-white">
              KINETIC <span className="text-emerald-400 font-light">STUDIO</span>
            </span>
            <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">BRAND • MOTION • DIGITAL PRODUCTS</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-wider text-slate-300">
          <a href="#work" className="hover:text-emerald-400 transition-colors">WORK</a>
          <a href="#clients" className="hover:text-emerald-400 transition-colors">CLIENTS</a>
          <a href="#estimator" className="hover:text-emerald-400 transition-colors">ESTIMATOR</a>
          <a href="#agency" className="hover:text-emerald-400 transition-colors">AGENCY</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsEstimatorOpen(true)}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs hover:bg-emerald-400 transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <Calculator className="w-3.5 h-3.5" />
            <span>ESTIMATE PROJECT</span>
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl border border-white/10 hover:bg-white/10 text-slate-400 hover:text-white transition-colors"
              title="Close Showcase"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-mono uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '8s' }} />
            <span>Global Creative Engineering Studio</span>
          </div>

          <h1 className="text-4xl md:text-8xl font-black tracking-tighter text-white leading-none">
            WE MAKE BRANDS <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              IMPOSSIBLE TO IGNORE.
            </span>
          </h1>

          <p className="max-w-2xl text-slate-300 text-base md:text-xl font-light leading-relaxed">
            Partnering with ambitious founders and Fortune 500 innovators to build category-defining visual identities, WebGL platforms, and motion campaigns.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-4">
            <a
              href="#work"
              className="px-8 py-4 rounded-xl bg-white text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all flex items-center gap-2 shadow-xl"
            >
              <span>EXPLORE CASE STUDIES</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              onClick={() => setIsContactOpen(true)}
              className="px-8 py-4 rounded-xl border border-white/20 bg-white/5 backdrop-blur-md text-white font-bold text-xs uppercase tracking-wider hover:bg-white/10 transition-all flex items-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-emerald-400" />
              <span>BOOK DIRECT DISCOVERY CALL</span>
            </button>
          </div>
        </div>

        {/* Agency Performance Stats Bar */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-16 p-6 rounded-2xl bg-white/5 border border-white/10 backdrop-blur-md">
          <div>
            <div className="text-3xl font-extrabold text-emerald-400 font-mono">150+</div>
            <div className="text-xs text-slate-400 font-mono uppercase mt-1">Awwwards & FWA Honors</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white font-mono">99.4%</div>
            <div className="text-xs text-slate-400 font-mono uppercase mt-1">Client Retention Rate</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-emerald-400 font-mono">$2.4B+</div>
            <div className="text-xs text-slate-400 font-mono uppercase mt-1">Client Enterprise Value</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold text-white font-mono">06 Days</div>
            <div className="text-xs text-slate-400 font-mono uppercase mt-1">Avg Design Sprint Kickoff</div>
          </div>
        </div>
      </section>

      {/* Client Marquee Logo Ticker */}
      <section id="clients" className="py-8 bg-black/60 border-y border-white/10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 text-center mb-4">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">TRUSTED BY INDUSTRY TITANS WORLDWIDE</span>
        </div>
        <div className="flex items-center justify-around gap-8 py-2 overflow-x-auto no-scrollbar font-mono font-black text-xl md:text-3xl text-slate-600 tracking-widest select-none">
          {CLIENT_LOGOS.map((logo, idx) => (
            <span key={idx} className="hover:text-emerald-400 transition-colors cursor-pointer px-4">
              {logo}
            </span>
          ))}
        </div>
      </section>

      {/* Interactive Case Study Grid */}
      <section id="work" className="py-20 px-4 md:px-8 max-w-7xl mx-auto space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">SELECTED PORTFOLIO</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white mt-1">CASE STUDIES</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all ${
                  activeCategory === cat
                    ? 'bg-emerald-500 text-slate-950 font-bold shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredStudies.map((study) => (
            <div
              key={study.id}
              onClick={() => setSelectedCaseStudy(study)}
              className="group cursor-pointer rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-emerald-500/50 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/10 flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                <img
                  src={study.image}
                  alt={study.title}
                  onError={(e) => handleImageError(e)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-mono text-emerald-400 uppercase">
                  {study.category}
                </div>
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-emerald-500 text-slate-950 font-mono text-[10px] font-bold">
                  {study.impact}
                </div>
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 uppercase">{study.client} • {study.year}</span>
                  <h3 className="text-2xl font-extrabold text-white group-hover:text-emerald-400 transition-colors mt-0.5">
                    {study.title}
                  </h3>
                  <p className="text-xs text-slate-400 font-light line-clamp-2 mt-2">
                    {study.challenge}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 text-[10px] truncate max-w-[200px]">{study.awards}</span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    VIEW CASE <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section: Project Cost Estimator & Brief Builder */}
      <section id="estimator" className="py-20 px-4 md:px-8 bg-black/40 border-y border-white/10">
        <div className="max-w-4xl mx-auto space-y-10">
          <div className="text-center space-y-3">
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">INTERACTIVE CALCULATOR</span>
            <h2 className="text-3xl md:text-5xl font-extrabold text-white">PROJECT BRIEF & COST ESTIMATOR</h2>
            <p className="text-sm text-slate-400 font-light">
              Select your required creative modules and target delivery schedule for an instant transparent investment range.
            </p>
          </div>

          <div className="p-6 md:p-8 rounded-3xl bg-[#12141a] border border-white/10 space-y-8 shadow-2xl">
            {/* Module Picker */}
            <div className="space-y-3">
              <label className="block text-xs font-mono text-slate-400 uppercase">1. SELECT CREATIVE SCOPE MODULES</label>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { name: 'Branding & Identity', cost: '$15,000' },
                  { name: '3D & Motion', cost: '$20,000' },
                  { name: 'Web Design', cost: '$25,000' },
                  { name: 'Campaigns', cost: '$18,000' }
                ].map((mod) => {
                  const isSelected = estimatorState.services.includes(mod.name);
                  return (
                    <button
                      key={mod.name}
                      type="button"
                      onClick={() => toggleServiceChoice(mod.name)}
                      className={`p-4 rounded-xl border text-left flex flex-col justify-between transition-all ${
                        isSelected
                          ? 'bg-emerald-500/10 border-emerald-500 text-white shadow-lg'
                          : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-2">
                        <span className="text-xs font-mono font-bold">{mod.name}</span>
                        {isSelected && <Check className="w-4 h-4 text-emerald-400" />}
                      </div>
                      <span className="text-[10px] font-mono text-slate-500">BASE: {mod.cost}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Timeline Picker */}
            <div className="space-y-3">
              <label className="block text-xs font-mono text-slate-400 uppercase">2. TIMELINE URGENCY</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {['Standard (6 Weeks)', 'Rush Sprint (3 Weeks +30%)', 'Enterprise Milestone (12 Weeks)'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEstimatorState({ ...estimatorState, timeline: t })}
                    className={`p-3.5 rounded-xl border text-xs font-mono text-left transition-all ${
                      estimatorState.timeline === t
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-300 font-bold'
                        : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Price Preview Card */}
            <div className="p-6 rounded-2xl bg-black/60 border border-emerald-500/30 flex flex-col md:flex-row items-center justify-between gap-6">
              <div>
                <span className="text-xs font-mono text-slate-400">ESTIMATED AGENCY INVESTMENT</span>
                <div className="text-4xl font-extrabold text-emerald-400 font-mono">
                  ${calculatedEstimate.toLocaleString()} <span className="text-xs text-slate-400 font-normal">EST. TOTAL</span>
                </div>
                <p className="text-[11px] text-slate-500 font-mono mt-1">
                  Includes full IP assignment, design source files, and 30-day post-launch support.
                </p>
              </div>

              <button
                onClick={() => setIsEstimatorOpen(true)}
                className="w-full md:w-auto px-6 py-3.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-emerald-400 transition-all flex items-center justify-center gap-2 shadow-xl"
              >
                <Send className="w-4 h-4" />
                <span>SUBMIT FORMAL BRIEF</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Modal: Case Study Detail */}
      {selectedCaseStudy && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 md:p-8 overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-3xl bg-[#12141a] border border-white/20 overflow-hidden shadow-2xl space-y-6 my-auto p-6 md:p-8">
            <button
              onClick={() => setSelectedCaseStudy(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-mono">
                  {selectedCaseStudy.category}
                </span>
                <span className="text-xs font-mono text-slate-400">CLIENT: {selectedCaseStudy.client}</span>
              </div>

              <h2 className="text-3xl md:text-5xl font-black text-white">{selectedCaseStudy.title}</h2>
            </div>

            <div className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
              <img
                src={selectedCaseStudy.image}
                alt={selectedCaseStudy.title}
                onError={(e) => handleImageError(e)}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-white/10 text-xs font-light text-slate-300">
              <div className="space-y-2">
                <h4 className="font-mono text-emerald-400 uppercase font-bold text-xs">THE CHALLENGE</h4>
                <p>{selectedCaseStudy.challenge}</p>
              </div>

              <div className="space-y-2">
                <h4 className="font-mono text-emerald-400 uppercase font-bold text-xs">OUR SOLUTION</h4>
                <p>{selectedCaseStudy.solution}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-mono text-slate-400 uppercase font-bold text-xs">DELIVERABLES DELIVERED</h4>
              <div className="flex flex-wrap gap-2">
                {selectedCaseStudy.deliverables.map((d, i) => (
                  <span key={i} className="px-3 py-1 rounded-lg bg-white/5 border border-white/10 text-xs font-mono text-slate-200">
                    {d}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Formal Brief Submission */}
      {isEstimatorOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#12141a] border border-emerald-500/30 overflow-hidden shadow-2xl p-6 md:p-8 space-y-6 my-auto">
            <button
              onClick={() => setIsEstimatorOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {estimatorSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500 text-emerald-400 flex items-center justify-center mx-auto animate-bounce">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-extrabold text-white">PROJECT BRIEF RECEIVED</h3>
                <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
                  Our agency partner will review your scope requirements (${calculatedEstimate.toLocaleString()} est.) and send a custom proposal link within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleEstimatorSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-emerald-400 uppercase tracking-widest">KICKSTART COLLABORATION</span>
                  <h3 className="text-2xl font-extrabold text-white mt-1">TRANSMIT AGENCY BRIEF</h3>
                </div>

                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-mono text-emerald-300">
                  ESTIMATED INVESTMENT RANGE: ${calculatedEstimate.toLocaleString()}
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">YOUR NAME / ORGANIZATION</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex Morgan (AURA Robotics)"
                    value={estimatorState.clientName}
                    onChange={(e) => setEstimatorState({ ...estimatorState, clientName: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">WORK EMAIL ADDRESS</label>
                  <input
                    type="email"
                    required
                    placeholder="alex@aurarobotics.com"
                    value={estimatorState.clientEmail}
                    onChange={(e) => setEstimatorState({ ...estimatorState, clientEmail: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">PROJECT DETAILS / NOTES</label>
                  <textarea
                    rows={3}
                    placeholder="Briefly describe project objectives or link to current site..."
                    value={estimatorState.projectNotes}
                    onChange={(e) => setEstimatorState({ ...estimatorState, projectNotes: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-emerald-500 text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-emerald-400 transition-all flex items-center justify-center gap-2 shadow-xl"
                >
                  <Send className="w-4 h-4" />
                  <span>TRANSMIT BRIEF NOW</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Modal: Direct Contact / Discovery Call Modal */}
      {isContactOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-md rounded-3xl bg-[#12141a] border border-white/20 overflow-hidden shadow-2xl p-6 space-y-6 my-auto text-center">
            <button
              onClick={() => setIsContactOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500 flex items-center justify-center mx-auto">
              <MessageSquare className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-extrabold text-white">BOOK DISCOVERY CALL</h3>
              <p className="text-xs text-slate-400 font-mono">
                Connect directly with a Founding Partner for a 30-minute design strategy session.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-left text-xs font-mono space-y-2 text-slate-300">
              <div>📍 London Studio: +44 20 7946 0912</div>
              <div>📍 New York Studio: +1 212 555 0198</div>
              <div>✉️ Direct Inbox: partner@kinetic-studio.design</div>
            </div>

            <button
              onClick={() => setIsContactOpen(false)}
              className="w-full py-3 rounded-xl bg-white text-slate-950 font-bold text-xs uppercase tracking-wider hover:bg-slate-200 transition-all"
            >
              CLOSE WINDOW
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer id="agency" className="border-t border-white/10 bg-black/80 py-12 px-4 md:px-8 text-xs font-mono text-slate-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <span className="text-lg font-black text-white tracking-widest uppercase">KINETIC STUDIO</span>
            <p className="text-slate-500 font-light text-[11px]">
              Independent creative agency crafting hyper-responsive brand identities, 3D WebGL experiences, and commercial motion films.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">GLOBAL HUBS</h4>
            <p>London: Shoreditch High St 14</p>
            <p>New York: Soho, Mercer St 88</p>
            <p>Tokyo: Shibuya City 2-10</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">RECOGNITION</h4>
            <p className="text-slate-500">FWA Site of the Year 2025</p>
            <p className="text-slate-500">Cannes Lions Independent Agency Gold</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">NEW BUSINESS</h4>
            <p className="text-emerald-400">hello@kinetic-studio.design</p>
            <p className="text-slate-500">+1 (800) 992-KINETIC</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-slate-500">
          <span>© 2026 KINETIC CREATIVE STUDIO GROUP. ALL RIGHTS RESERVED.</span>
          <span>BUILD VERSION 4.2.0 • REACT & TAILWIND</span>
        </div>
      </footer>
    </div>
  );
}
