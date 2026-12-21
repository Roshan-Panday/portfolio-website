import React, { useState, useMemo } from 'react';
import {
  Dumbbell,
  Zap,
  Clock,
  Flame,
  Calendar,
  UserCheck,
  Check,
  X,
  ChevronRight,
  Calculator,
  Award,
  Sparkles,
  Shield,
  HeartPulse,
  Send,
  Star,
  Users
} from 'lucide-react';

const handleImageError = (e, fallbackSrc) => {
  e.target.onerror = null;
  e.target.src =
    fallbackSrc ||
    'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1200&q=80&auto=format&fit=crop';
};

const WORKOUT_PROGRAMS = [
  {
    id: 'prog1',
    title: 'HYPER-HIIT Conditioning',
    category: 'HIIT & Conditioning',
    intensity: 'HIGH INTENSITY',
    calories: '750 kcal/hr',
    duration: '50 Mins',
    trainer: 'Coach Marcus Vance',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&q=80&auto=format&fit=crop',
    description: 'High-octane interval training blending kettlebell sprints, sled pushes, and plyometric conditioning.'
  },
  {
    id: 'prog2',
    title: 'Olympic Strength & Barbell',
    category: 'Strength & Muscle',
    intensity: 'MAX STRENGTH',
    calories: '550 kcal/hr',
    duration: '60 Mins',
    trainer: 'Coach Elena Rostova',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80&auto=format&fit=crop',
    description: 'Master clean & jerks, deadlifts, and back squats with competition-grade Eleiko barbell platforms.'
  },
  {
    id: 'prog3',
    title: 'Vinyasa Flow & Mobility Lab',
    category: 'Yoga & Mobility',
    intensity: 'MODERATE',
    calories: '380 kcal/hr',
    duration: '60 Mins',
    trainer: 'Instructor Maya Lin',
    image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=1200&q=80&auto=format&fit=crop',
    description: 'Decompress tight joints, increase athletic range of motion, and reset nervous system recovery.'
  },
  {
    id: 'prog4',
    title: 'Title Boxing & Heavy Bag',
    category: 'Boxing & Combat',
    intensity: 'HIGH INTENSITY',
    calories: '820 kcal/hr',
    duration: '45 Mins',
    trainer: 'Coach Jaxson Creed',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&q=80&auto=format&fit=crop',
    description: 'Authentic pugilistic footwork, heavy bag combinations, and core conditioning drills.'
  },
  {
    id: 'prog5',
    title: 'Infrared Sauna & Cryo Reset',
    category: 'Yoga & Mobility',
    intensity: 'RECOVERY',
    calories: '150 kcal/hr',
    duration: '30 Mins',
    trainer: 'Recovery Team',
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80&auto=format&fit=crop',
    description: 'Contrast therapy pairing sub-zero cryotherapy chambers with full-spectrum infrared detox saunas.'
  }
];

const SCHEDULE_DATA = [
  { id: 's1', day: 'Mon', time: '06:00 AM', name: 'HYPER-HIIT', trainer: 'Marcus Vance', spots: 3, timeOfDay: 'Morning' },
  { id: 's2', day: 'Mon', time: '08:00 AM', name: 'Olympic Barbell', trainer: 'Elena Rostova', spots: 5, timeOfDay: 'Morning' },
  { id: 's3', day: 'Mon', time: '05:30 PM', name: 'Title Boxing', trainer: 'Jaxson Creed', spots: 2, timeOfDay: 'Evening' },
  { id: 's4', day: 'Tue', time: '07:00 AM', name: 'Vinyasa Flow', trainer: 'Maya Lin', spots: 8, timeOfDay: 'Morning' },
  { id: 's5', day: 'Tue', time: '12:00 PM', name: 'HYPER-HIIT Express', trainer: 'Marcus Vance', spots: 4, timeOfDay: 'Afternoon' },
  { id: 's6', day: 'Wed', time: '06:00 PM', name: 'Olympic Barbell', trainer: 'Elena Rostova', spots: 1, timeOfDay: 'Evening' },
  { id: 's7', day: 'Thu', time: '08:00 AM', name: 'Title Boxing', trainer: 'Jaxson Creed', spots: 6, timeOfDay: 'Morning' },
  { id: 's8', day: 'Fri', time: '05:00 PM', name: 'Cryo & Mobility', trainer: 'Recovery Team', spots: 7, timeOfDay: 'Evening' }
];

const TRAINERS = [
  {
    id: 't1',
    name: 'Marcus Vance',
    title: 'Head of High-Performance Conditioning',
    specialty: 'CrossFit Games Finalist • CSCS Certified',
    image: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80&auto=format&fit=crop',
    bio: 'Ex-Olympic decathlete with 12+ years of elite athletic coaching. Specializes in explosive power, metabolic conditioning, and VO2 max optimization.',
    quote: 'Excuses don’t build capacity. Standards do.'
  },
  {
    id: 't2',
    name: 'Elena Rostova',
    title: 'Senior Strength Coach & Biomechanics',
    specialty: 'Master USAW Coach • Kinetic Specialist',
    image: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&q=80&auto=format&fit=crop',
    bio: 'Dedicated to perfect mechanical efficiency and injury prevention. Has coached over 40 national powerlifting record holders.',
    quote: 'Technique is your highest strength multiplier.'
  },
  {
    id: 't3',
    name: 'Maya Lin',
    title: 'Mobility & Recovery Director',
    specialty: '500-hr E-RYT • Functional Movement Screen',
    image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=1200&q=80&auto=format&fit=crop',
    bio: 'Pioneer of athletic myofascial release and spinal decompression yoga tailored specifically for high-load powerlifters.',
    quote: 'True power lives in full unrestricted motion.'
  }
];

export default function FitnessGymTemplate({ onClose }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeDay, setActiveDay] = useState('Mon');
  const [timeFilter, setTimeFilter] = useState('All');
  const [selectedTrainer, setSelectedTrainer] = useState(null);
  const [selectedClass, setSelectedClass] = useState(null);

  // Membership Calculator State
  const [tier, setTier] = useState('pro'); // 'basic' | 'pro' | 'vip'
  const [isAnnual, setIsAnnual] = useState(true);
  const [addons, setAddons] = useState({
    sauna: true,
    trainer: false,
    nutrition: true,
    guests: false
  });

  const [isJoinOpen, setIsJoinOpen] = useState(false);
  const [joinSubmitted, setJoinSubmitted] = useState(false);

  const categories = ['All', 'Strength & Muscle', 'HIIT & Conditioning', 'Yoga & Mobility', 'Boxing & Combat'];
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

  const filteredPrograms = useMemo(() => {
    if (activeCategory === 'All') return WORKOUT_PROGRAMS;
    return WORKOUT_PROGRAMS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const filteredSchedule = useMemo(() => {
    return SCHEDULE_DATA.filter((s) => {
      const dayMatch = s.day === activeDay;
      const timeMatch = timeFilter === 'All' || s.timeOfDay === timeFilter;
      return dayMatch && timeMatch;
    });
  }, [activeDay, timeFilter]);

  // Calculate dynamic monthly fee
  const calculatedCost = useMemo(() => {
    let base = tier === 'basic' ? 79 : tier === 'pro' ? 149 : 249;
    if (addons.sauna) base += 30;
    if (addons.trainer) base += 80;
    if (addons.nutrition) base += 25;
    if (addons.guests) base += 20;

    if (isAnnual) base *= 0.75; // 25% discount
    return Math.round(base);
  }, [tier, isAnnual, addons]);

  const handleJoinSubmit = (e) => {
    e.preventDefault();
    setJoinSubmitted(true);
    setTimeout(() => {
      setJoinSubmitted(false);
      setIsJoinOpen(false);
    }, 2500);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 bg-[#0b0f19] selection:bg-cyan-500/30 selection:text-cyan-200"
      style={{
        backgroundColor: 'var(--bg, #0b0f19)',
        color: 'var(--text, #f1f5f9)'
      }}
    >
      {/* Navigation Header */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0b0f19]/85 border-b border-white/10 px-4 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500 text-slate-950 font-extrabold flex items-center justify-center shadow-lg shadow-cyan-500/20">
            <Dumbbell className="w-5 h-5" />
          </div>
          <div>
            <span className="text-lg font-black tracking-wider uppercase text-white">
              PULSE <span className="text-cyan-400 font-light">ATHLETIC</span>
            </span>
            <p className="text-[10px] text-slate-400 font-mono tracking-widest uppercase">HIGH-PERFORMANCE GYM & RECOVERY LAB</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-8 text-xs font-mono tracking-wider text-slate-300 uppercase">
          <a href="#programs" className="hover:text-cyan-400 transition-colors">PROGRAMS</a>
          <a href="#schedule" className="hover:text-cyan-400 transition-colors">SCHEDULE</a>
          <a href="#calculator" className="hover:text-cyan-400 transition-colors">CALCULATOR</a>
          <a href="#coaches" className="hover:text-cyan-400 transition-colors">COACHES</a>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsJoinOpen(true)}
            className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider hover:bg-cyan-300 transition-all flex items-center gap-2 shadow-lg shadow-cyan-500/20"
          >
            <Zap className="w-3.5 h-3.5 fill-current" />
            <span>CLAIM 1-DAY PASS</span>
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
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-400 text-xs font-mono uppercase tracking-widest">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Athletic Facility & Cryo Lab</span>
            </div>

            <h1 className="text-4xl md:text-7xl font-black tracking-tight text-white uppercase leading-none">
              FORGE YOUR <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-teal-300 to-amber-400">
                PEAK HUMANITY
              </span>
            </h1>

            <p className="text-slate-300 text-base md:text-lg font-light leading-relaxed">
              Equipped with Olympic competition barbells, high-intensity turf lanes, infrared recovery saunas, and elite athletic performance coaches.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={() => setIsJoinOpen(true)}
                className="px-8 py-4 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider hover:bg-cyan-300 transition-all flex items-center gap-2 shadow-xl shadow-cyan-500/10"
              >
                <span>JOIN THE CLUB</span>
                <ChevronRight className="w-4 h-4" />
              </button>
              <a
                href="#calculator"
                className="px-8 py-4 rounded-xl border border-white/20 bg-white/5 text-white font-bold text-xs uppercase tracking-wider hover:bg-white/10 transition-all flex items-center gap-2"
              >
                <Calculator className="w-4 h-4 text-cyan-400" />
                <span>CALCULATE MEMBERSHIP</span>
              </a>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/10 text-center font-mono">
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="text-2xl font-bold text-cyan-400">24/7</div>
                <div className="text-[10px] text-slate-400 uppercase mt-1">Keycard Access</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="text-2xl font-bold text-white">45+</div>
                <div className="text-[10px] text-slate-400 uppercase mt-1">Weekly Classes</div>
              </div>
              <div className="p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="text-2xl font-bold text-cyan-400">-110°C</div>
                <div className="text-[10px] text-slate-400 uppercase mt-1">Cryo Chamber</div>
              </div>
            </div>
          </div>

          <div className="relative aspect-[4/3] rounded-3xl overflow-hidden border border-white/10 shadow-2xl">
            <img
              src="https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=1200&q=80&auto=format&fit=crop"
              alt="PULSE Gym Barbell Facility"
              onError={(e) => handleImageError(e)}
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-black/80 backdrop-blur-md border border-white/10 flex items-center justify-between text-xs font-mono">
              <span className="text-white font-bold flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
                ATHLETIC FACILITY OPEN NOW
              </span>
              <span className="text-cyan-400">LIVE CAPACITY: 42%</span>
            </div>
          </div>
        </div>
      </section>

      {/* Section: Workout Programs Cards */}
      <section id="programs" className="py-20 px-4 md:px-8 max-w-7xl mx-auto space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">TRAINING MODULES</span>
            <h2 className="text-3xl md:text-5xl font-black text-white mt-1">WORKOUT PROGRAMS</h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all ${
                  activeCategory === cat
                    ? 'bg-cyan-400 text-slate-950 font-bold shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredPrograms.map((prog) => (
            <div
              key={prog.id}
              className="group rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-slate-900">
                <img
                  src={prog.image}
                  alt={prog.title}
                  onError={(e) => handleImageError(e)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-mono text-cyan-300 font-bold uppercase">
                  {prog.category}
                </div>
                <div className="absolute top-3 right-3 px-3 py-1 rounded-full bg-cyan-400 text-slate-950 font-mono text-[10px] font-extrabold uppercase">
                  {prog.intensity}
                </div>
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-xl font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {prog.title}
                  </h3>
                  <p className="text-xs text-slate-400 font-light mt-2 leading-relaxed">
                    {prog.description}
                  </p>
                </div>

                <div className="space-y-3 pt-4 border-t border-white/10 text-xs font-mono text-slate-300">
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-400"><Flame className="w-3.5 h-3.5 text-amber-400" /> BURN RATE:</span>
                    <span className="text-white font-bold">{prog.calories}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-400"><Clock className="w-3.5 h-3.5 text-cyan-400" /> DURATION:</span>
                    <span className="text-white font-bold">{prog.duration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="flex items-center gap-1.5 text-slate-400"><UserCheck className="w-3.5 h-3.5 text-emerald-400" /> LEAD COACH:</span>
                    <span className="text-cyan-300 font-bold">{prog.trainer}</span>
                  </div>

                  <button
                    onClick={() => setIsJoinOpen(true)}
                    className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-cyan-400 hover:text-slate-950 text-white font-bold text-xs uppercase tracking-wider transition-all mt-2"
                  >
                    RESERVE SPOT IN CLASS
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section: Interactive Class Schedule Table */}
      <section id="schedule" className="py-20 px-4 md:px-8 bg-black/40 border-y border-white/10">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">WEEKLY TIMETABLE</span>
              <h2 className="text-3xl md:text-5xl font-black text-white mt-1">CLASS SCHEDULE</h2>
            </div>

            {/* Day Selector Tabs */}
            <div className="flex items-center gap-2 p-1.5 rounded-xl bg-white/5 border border-white/10">
              {days.map((d) => (
                <button
                  key={d}
                  onClick={() => setActiveDay(d)}
                  className={`px-4 py-2 rounded-lg text-xs font-mono uppercase tracking-wider transition-all ${
                    activeDay === d ? 'bg-cyan-400 text-slate-950 font-bold shadow' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>

          {/* Time Filter Pills */}
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="text-slate-500 uppercase mr-2">TIME OF DAY:</span>
            {['All', 'Morning', 'Afternoon', 'Evening'].map((t) => (
              <button
                key={t}
                onClick={() => setTimeFilter(t)}
                className={`px-3 py-1 rounded-full border transition-all ${
                  timeFilter === t ? 'border-cyan-400 text-cyan-300 bg-cyan-400/10' : 'border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          {/* Schedule List */}
          <div className="space-y-3">
            {filteredSchedule.length === 0 ? (
              <div className="p-8 text-center text-xs font-mono text-slate-500 bg-white/5 rounded-2xl">
                No classes scheduled for the selected time filter.
              </div>
            ) : (
              filteredSchedule.map((s) => (
                <div
                  key={s.id}
                  className="p-4 rounded-2xl bg-white/5 border border-white/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 hover:border-cyan-500/40 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className="px-3 py-1.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-xs font-bold">
                      {s.time}
                    </div>
                    <div>
                      <h4 className="text-base font-bold text-white">{s.name}</h4>
                      <p className="text-xs text-slate-400 font-mono">Lead Coach: {s.trainer}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end">
                    <span className="text-xs font-mono text-amber-400 flex items-center gap-1">
                      <Users className="w-3.5 h-3.5" /> {s.spots} SPOTS LEFT
                    </span>
                    <button
                      onClick={() => setSelectedClass(s)}
                      className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider hover:bg-cyan-300 transition-all"
                    >
                      BOOK SPOT
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Section: Membership Cost Calculator */}
      <section id="calculator" className="py-20 px-4 md:px-8 max-w-5xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">TRANSPARENT PRICING</span>
          <h2 className="text-3xl md:text-5xl font-black text-white">MEMBERSHIP COST CALCULATOR</h2>
          <p className="text-sm text-slate-400 font-light">
            Customize your membership package with instant total pricing updates.
          </p>
        </div>

        <div className="p-6 md:p-8 rounded-3xl bg-[#101624] border border-white/10 space-y-8 shadow-2xl">
          {/* Billing Cycle Toggle */}
          <div className="flex items-center justify-center gap-4">
            <span className={`text-xs font-mono ${!isAnnual ? 'text-white font-bold' : 'text-slate-400'}`}>MONTHLY BILLING</span>
            <button
              onClick={() => setIsAnnual(!isAnnual)}
              className="relative w-14 h-8 rounded-full bg-cyan-500/20 border border-cyan-400 p-1 transition-all"
            >
              <div
                className={`w-6 h-6 rounded-full bg-cyan-400 transition-transform ${
                  isAnnual ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
            <span className={`text-xs font-mono flex items-center gap-1.5 ${isAnnual ? 'text-cyan-300 font-bold' : 'text-slate-400'}`}>
              ANNUAL BILLING <span className="px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-[10px] font-extrabold">SAVE 25%</span>
            </span>
          </div>

          {/* Tier Selection */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { id: 'basic', name: 'Basic Athlete', price: 79, desc: 'Gym floor access & standard lockers' },
              { id: 'pro', name: 'Pro Performance', price: 149, desc: 'Unlimited classes + recovery spa access' },
              { id: 'vip', name: 'VIP Elite Lab', price: 249, desc: 'Personal trainer + 24/7 VIP lounge & Cryo' }
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTier(t.id)}
                className={`p-5 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                  tier === t.id
                    ? 'bg-cyan-500/10 border-cyan-400 text-white shadow-xl'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/30'
                }`}
              >
                <div>
                  <h4 className="text-base font-extrabold text-white">{t.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">{t.desc}</p>
                </div>
                <div className="text-2xl font-bold font-mono text-cyan-400 mt-4">${t.price}/mo</div>
              </button>
            ))}
          </div>

          {/* Add-ons Checklist */}
          <div className="space-y-3">
            <label className="block text-xs font-mono text-slate-400 uppercase">OPTIONAL RECOVERY & COACHING ADD-ONS</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { key: 'sauna', label: 'Infrared Sauna (+ $30)' },
                { key: 'trainer', label: '1-on-1 PT Session (+ $80)' },
                { key: 'nutrition', label: 'Macro Nutrition Plan (+ $25)' },
                { key: 'guests', label: 'Unlimited Guest Pass (+ $20)' }
              ].map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setAddons({ ...addons, [item.key]: !addons[item.key] })}
                  className={`p-3 rounded-xl border text-xs font-mono text-left flex items-center justify-between transition-all ${
                    addons[item.key]
                      ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300 font-bold'
                      : 'bg-white/5 border-white/10 text-slate-400 hover:border-white/20'
                  }`}
                >
                  <span>{item.label}</span>
                  {addons[item.key] && <Check className="w-4 h-4 text-cyan-400" />}
                </button>
              ))}
            </div>
          </div>

          {/* Total Calculation Output */}
          <div className="p-6 rounded-2xl bg-black/60 border border-cyan-400/40 flex flex-col md:flex-row items-center justify-between gap-6">
            <div>
              <span className="text-xs font-mono text-slate-400">TOTAL ESTIMATED DUES</span>
              <div className="text-4xl font-black text-cyan-400 font-mono">
                ${calculatedCost} <span className="text-xs text-slate-400 font-normal">/ MONTH</span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono mt-1">
                Zero sign-up fees • Cancel anytime after 30 days.
              </p>
            </div>

            <button
              onClick={() => setIsJoinOpen(true)}
              className="w-full md:w-auto px-8 py-4 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider hover:bg-cyan-300 transition-all shadow-xl"
            >
              CLAIM MEMBERSHIP PASS
            </button>
          </div>
        </div>
      </section>

      {/* Section: Trainer Bios Popups */}
      <section id="coaches" className="py-20 px-4 md:px-8 max-w-7xl mx-auto space-y-10">
        <div className="text-center space-y-3">
          <span className="text-xs font-mono text-cyan-400 tracking-widest uppercase">WORLD-CLASS COACHES</span>
          <h2 className="text-3xl md:text-5xl font-black text-white">MEET THE INSTRUCTORS</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {TRAINERS.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelectedTrainer(t)}
              className="group cursor-pointer rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-cyan-400/50 transition-all duration-300 flex flex-col justify-between"
            >
              <div className="aspect-[4/3] overflow-hidden bg-slate-900">
                <img
                  src={t.image}
                  alt={t.name}
                  onError={(e) => handleImageError(e)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              <div className="p-6 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] font-mono text-cyan-400 uppercase">{t.specialty}</span>
                  <h3 className="text-2xl font-bold text-white group-hover:text-cyan-300 transition-colors mt-1">
                    {t.name}
                  </h3>
                  <p className="text-xs text-slate-400 font-mono mt-1">{t.title}</p>
                </div>

                <div className="pt-3 border-t border-white/10 text-xs font-mono text-cyan-400 flex items-center justify-between">
                  <span>VIEW FULL BIO</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Modal: Trainer Bio */}
      {selectedTrainer && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-xl rounded-3xl bg-[#101624] border border-cyan-400/30 overflow-hidden shadow-2xl p-6 md:p-8 space-y-6 my-auto">
            <button
              onClick={() => setSelectedTrainer(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4">
              <img
                src={selectedTrainer.image}
                alt={selectedTrainer.name}
                onError={(e) => handleImageError(e)}
                className="w-20 h-20 rounded-2xl object-cover border border-cyan-400"
              />
              <div>
                <span className="text-xs font-mono text-cyan-400 uppercase">{selectedTrainer.specialty}</span>
                <h3 className="text-2xl font-bold text-white">{selectedTrainer.name}</h3>
                <p className="text-xs text-slate-400 font-mono">{selectedTrainer.title}</p>
              </div>
            </div>

            <p className="text-xs text-slate-300 font-light leading-relaxed">
              {selectedTrainer.bio}
            </p>

            <div className="p-4 rounded-xl bg-white/5 border border-white/10 text-xs font-mono italic text-amber-300">
              "{selectedTrainer.quote}"
            </div>

            <button
              onClick={() => {
                setSelectedTrainer(null);
                setIsJoinOpen(true);
              }}
              className="w-full py-3.5 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider hover:bg-cyan-300 transition-all flex items-center justify-center gap-2 shadow-xl"
            >
              <Calendar className="w-4 h-4" />
              <span>BOOK 1-ON-1 TRIAL WITH {selectedTrainer.name.toUpperCase()}</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal: Class Booking */}
      {selectedClass && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-md rounded-3xl bg-[#101624] border border-cyan-400/30 overflow-hidden shadow-2xl p-6 space-y-6 my-auto text-center">
            <button
              onClick={() => setSelectedClass(null)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-full bg-cyan-500/20 text-cyan-400 border border-cyan-400 flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-black text-white uppercase">{selectedClass.name}</h3>
              <p className="text-xs text-slate-400 font-mono">
                {selectedClass.day} @ {selectedClass.time} • Instructor: {selectedClass.trainer}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/20 text-xs font-mono text-cyan-300">
              {selectedClass.spots} SPOTS REMAINING IN THIS SESSION
            </div>

            <button
              onClick={() => {
                setSelectedClass(null);
                setIsJoinOpen(true);
              }}
              className="w-full py-3.5 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider hover:bg-cyan-300 transition-all"
            >
              CONFIRM CLASS RESERVATION
            </button>
          </div>
        </div>
      )}

      {/* Modal: Membership / Free Pass Request Form */}
      {isJoinOpen && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xl flex items-center justify-center p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg rounded-3xl bg-[#101624] border border-cyan-400/30 overflow-hidden shadow-2xl p-6 md:p-8 space-y-6 my-auto">
            <button
              onClick={() => setIsJoinOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>

            {joinSubmitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-cyan-500/20 border border-cyan-400 text-cyan-400 flex items-center justify-center mx-auto animate-bounce">
                  <Check className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-white uppercase">PASS CLAIMED SUCCESSFULLY</h3>
                <p className="text-xs text-slate-400 font-mono max-w-md mx-auto">
                  Your 24-hour keycard pass barcode has been dispatched to your mobile. Show barcode at reception for entry.
                </p>
              </div>
            ) : (
              <form onSubmit={handleJoinSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest">JOIN THE PULSE ATHLETIC CLUB</span>
                  <h3 className="text-2xl font-black text-white mt-1">CLAIM 1-DAY VIP PASS</h3>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">FULL ATHLETE NAME</label>
                  <input
                    type="text"
                    required
                    placeholder="Full Name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">EMAIL ADDRESS</label>
                  <input
                    type="email"
                    required
                    placeholder="athlete@domain.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-slate-400 mb-1">PHONE NUMBER (FOR KEYCARD SMS)</label>
                  <input
                    type="tel"
                    required
                    placeholder="+1 (555) 000-0000"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-cyan-400 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-xl bg-cyan-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider hover:bg-cyan-300 transition-all flex items-center justify-center gap-2 shadow-xl"
                >
                  <Send className="w-4 h-4" />
                  <span>GENERATE KEYCARD PASS</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-black/80 py-12 px-4 md:px-8 text-xs font-mono text-slate-400">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-3">
            <span className="text-lg font-black text-white tracking-wider uppercase">PULSE ATHLETIC CLUB</span>
            <p className="text-slate-500 font-light text-[11px]">
              High-performance fitness center, Olympic lifting platforms, and sub-zero cryotherapy lab.
            </p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">LOCATION & HOURS</h4>
            <p>500 Athletic Way, Metro City</p>
            <p className="text-cyan-400">Open 24/7 for Members</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">RECOVERY SPA</h4>
            <p>Infrared Sauna: 06:00 - 23:00</p>
            <p>Cryotherapy Lab: 08:00 - 20:00</p>
          </div>

          <div className="space-y-2">
            <h4 className="text-white font-bold uppercase text-[11px]">CONTACT FACILITY</h4>
            <p>membership@pulse-athletic.club</p>
            <p className="text-slate-500">+1 (800) 555-PULSE</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto pt-8 mt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-slate-500">
          <span>© 2026 PULSE ATHLETIC CLUB LLC. ALL RIGHTS RESERVED.</span>
          <span>POWERED BY TAILWIND CSS & REACT</span>
        </div>
      </footer>
    </div>
  );
}
