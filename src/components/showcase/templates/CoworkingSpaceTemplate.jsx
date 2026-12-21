import React, { useState } from 'react';
import {
  Briefcase,
  MapPin,
  Wifi,
  Coffee,
  Mic,
  Shield,
  Clock,
  Users,
  Check,
  X,
  Calendar,
  Sparkles,
  ArrowRight,
  Layers,
  PhoneCall,
  Monitor,
  Key,
  Star,
  CheckCircle2,
  Building
} from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80&auto=format&fit=crop';

const handleImageError = (e) => {
  e.target.onerror = null;
  e.target.src = FALLBACK_IMAGE;
};

const LOCATIONS = [
  { id: 'loc-1', name: 'Downtown Tech Quarter', city: 'San Francisco, CA', capacity: '120 Desks Available' },
  { id: 'loc-2', name: 'Financial District Hub', city: 'New York, NY', capacity: '85 Desks Available' },
  { id: 'loc-3', name: 'Creative Arts Loft', city: 'Austin, TX', capacity: '95 Desks Available' },
  { id: 'loc-4', name: 'Silicon Bay Center', city: 'Seattle, WA', capacity: '140 Desks Available' }
];

const WORKSPACES = [
  {
    id: 'ws-1',
    name: 'Flex Hot Desk Pass',
    category: 'Hot Desk',
    priceMonthly: 290,
    priceDaily: 35,
    badge: 'Popular for Solo',
    teamSize: '1 Person',
    img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80&auto=format&fit=crop',
    desc: 'Unrestricted 24/7 access to open lounge desks, high-speed fiber internet, and artisan espresso bar.',
    features: [
      'Unassigned Open Desk Access',
      '10GB/s Fiber Wi-Fi & Ethernet',
      'Unlimited Specialty Coffee & Tea',
      '$50 Monthly Printing Credits',
      'Access to 4 Global Locations'
    ]
  },
  {
    id: 'ws-2',
    name: 'Reserved Dedicated Desk',
    category: 'Dedicated Desk',
    priceMonthly: 490,
    priceDaily: 55,
    badge: 'Member Favorite',
    teamSize: '1-2 People',
    img: 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=1200&q=80&auto=format&fit=crop',
    desc: 'Your own permanent ergonomic standing desk with lockable filing cabinet and dual-monitor mounts.',
    features: [
      'Personal Reserved Desk & Chair',
      'Lockable Pedestal Storage',
      '10 Free Conference Room Hours/mo',
      'Mail Handling & Business Address',
      '24/7 Secure Keycard Entrance'
    ]
  },
  {
    id: 'ws-3',
    name: 'Executive Private Suite',
    category: 'Private Office Suite',
    priceMonthly: 1450,
    priceDaily: 180,
    badge: 'Luxury Suite',
    teamSize: '4-8 People',
    img: 'https://images.unsplash.com/photo-1431540015161-0bf868a2d407?w=1200&q=80&auto=format&fit=crop',
    desc: 'Soundproof private glass office customized with executive furniture, private whiteboard wall, and door branding.',
    features: [
      'Fully Furnished Private Office',
      'Custom Corporate Logo Door Plaque',
      '25 Free Conference Room Hours/mo',
      'Dedicated High-Speed VLAN',
      'Daily Janitorial Sanitation'
    ]
  },
  {
    id: 'ws-4',
    name: 'Podcast & Media Broadcast Studio',
    category: 'Event Space & Boardroom',
    priceMonthly: 890,
    priceDaily: 120,
    badge: 'Media Ready',
    teamSize: '1-6 People',
    img: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=1200&q=80&auto=format&fit=crop',
    desc: 'Acoustically isolated sound studio equipped with 4K broadcast cameras, Shure microphones, and lighting rigs.',
    features: [
      'Soundproof Studio Acoustics',
      '4x Shure SM7B Broadcast Mics',
      'Rødecaster Pro Audio Console',
      '4K PTZ Multi-Camera Switcher',
      'On-site Audio Engineer Support'
    ]
  }
];

const AMENITIES = [
  { icon: Wifi, title: 'Gigabit Fiber WiFi', desc: 'Symmetrical 10Gbps connectivity with redundant failover.' },
  { icon: Coffee, title: 'Specialty Barista Bar', desc: 'Unlimited micro-roaster espresso, cold brew, and matcha.' },
  { icon: Mic, title: 'Podcast Sound Booths', desc: 'Acoustically isolated booths for video calls and recordings.' },
  { icon: Key, title: '24/7 Keycard Access', desc: 'Encrypted smartphone digital key access any day of the week.' },
  { icon: Building, title: 'Executive Boardrooms', desc: 'Ultra-HD conference displays with Video AI tracking.' },
  { icon: Shield, title: 'Enterprise Security', desc: 'Biometric locks, CCTV security, and private network VLANs.' }
];

export default function CoworkingSpaceTemplate({ onClose, isPreview = false }) {
  const [selectedLocation, setSelectedLocation] = useState(LOCATIONS[0]);
  const [activeCategory, setActiveCategory] = useState('All');
  const [billingCycle, setBillingCycle] = useState('monthly'); // 'monthly' | 'daily'

  // Booking / 3D Tour Modal State
  const [selectedWorkspace, setSelectedWorkspace] = useState(null);
  const [teamSizeInput, setTeamSizeInput] = useState(4);
  const [bookingDate, setBookingDate] = useState('2026-08-25');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const filteredWorkspaces = WORKSPACES.filter((ws) => {
    return activeCategory === 'All' || ws.category === activeCategory;
  });

  return (
    <div
      className="min-h-screen font-sans transition-colors duration-300 relative text-white"
      style={{ backgroundColor: 'var(--bg, #0a0d16)', color: 'var(--text, #ffffff)' }}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0a0d16]/85 border-b border-white/10 px-4 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 flex items-center justify-center font-bold">
              <Briefcase className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-widest uppercase font-mono bg-clip-text text-transparent bg-gradient-to-r from-white via-orange-200 to-orange-400">
                NEXUS HUB
              </h1>
              <p className="text-[10px] text-gray-400 font-mono">FLEXIBLE WORKSPACE NETWORK & PRIVATE SUITES</p>
            </div>
          </div>

          {/* Location Picker Header */}
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-3 py-1.5 text-xs font-mono">
              <MapPin className="w-3.5 h-3.5 text-orange-400" />
              <select
                value={selectedLocation.id}
                onChange={(e) => {
                  const loc = LOCATIONS.find((l) => l.id === e.target.value);
                  if (loc) setSelectedLocation(loc);
                }}
                className="bg-transparent text-white focus:outline-none cursor-pointer"
              >
                {LOCATIONS.map((loc) => (
                  <option key={loc.id} value={loc.id} className="bg-[#0a0d16]">
                    {loc.name} ({loc.city})
                  </option>
                ))}
              </select>
            </div>

            {onClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-gray-300 hover:text-white transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-12 md:py-20 px-4 lg:px-8 border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=1200&q=80&auto=format&fit=crop"
            alt="Coworking Lounge"
            onError={handleImageError}
            className="w-full h-full object-cover filter brightness-35"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0a0d16]/70 via-[#0a0d16]/80 to-[#0a0d16]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-6">
          <span className="px-3.5 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 font-mono text-xs font-bold uppercase tracking-widest">
            {selectedLocation.name} • {selectedLocation.capacity}
          </span>
          <h2 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white">
            WHERE INNOVATORS & TEAMS THRIVE
          </h2>
          <p className="text-gray-300 text-sm md:text-base max-w-2xl mx-auto font-light leading-relaxed">
            Beautifully designed flexible desk memberships, executive private suites, and broadcast studios engineered for modern productivity.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => {
                setSelectedWorkspace(WORKSPACES[0]);
                setBookingConfirmed(false);
              }}
              className="px-6 py-3.5 rounded-full bg-orange-400 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-orange-300 transition-all cursor-pointer shadow-lg shadow-orange-500/20"
            >
              <span>SCHEDULE VIRTUAL 3D TOUR</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-12 space-y-16">
        {/* Workspace Tier Section */}
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-4">
            <div>
              <h3 className="text-2xl font-bold uppercase font-mono">MEMBERSHIP TIERS & SPACES</h3>
              <p className="text-xs text-gray-400 font-mono">Select a workspace tier that fits your team size and workflow</p>
            </div>

            {/* Category Tabs & Billing Switch */}
            <div className="flex items-center gap-4">
              <div className="flex bg-white/5 p-1 rounded-xl border border-white/10 text-xs font-mono">
                <button
                  onClick={() => setBillingCycle('monthly')}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    billingCycle === 'monthly' ? 'bg-orange-400 text-black font-bold' : 'text-gray-400'
                  }`}
                >
                  Monthly Membership
                </button>
                <button
                  onClick={() => setBillingCycle('daily')}
                  className={`px-3 py-1 rounded-lg transition-all ${
                    billingCycle === 'daily' ? 'bg-orange-400 text-black font-bold' : 'text-gray-400'
                  }`}
                >
                  Day Pass
                </button>
              </div>
            </div>
          </div>

          {/* Grid of Tiers */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredWorkspaces.map((ws) => (
              <WorkspaceCard
                key={ws.id}
                workspace={ws}
                billingCycle={billingCycle}
                onSelect={() => {
                  setSelectedWorkspace(ws);
                  setBookingConfirmed(false);
                }}
              />
            ))}
          </div>
        </div>

        {/* Amenity Checklist Grid */}
        <div className="space-y-8 py-8 border-t border-white/10">
          <div className="text-center space-y-2 max-w-2xl mx-auto">
            <span className="text-orange-400 text-xs font-mono uppercase tracking-widest font-bold">ALL-INCLUDED WORKSPACE PERKS</span>
            <h3 className="text-2xl font-bold uppercase font-mono">EVERYTHING YOU NEED TO SCALE</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {AMENITIES.map((item, idx) => {
              const IconComp = item.icon;
              return (
                <div key={idx} className="p-6 rounded-2xl bg-white/5 border border-white/10 space-y-3 hover:border-orange-500/30 transition-all">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 border border-orange-500/30 text-orange-400 flex items-center justify-center">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-sm font-mono text-white">{item.title}</h4>
                  <p className="text-xs text-gray-400 leading-relaxed font-light">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      {/* Virtual 3D Tour & Workspace Reservation Modal */}
      {selectedWorkspace && (
        <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0f131f] border border-white/15 rounded-3xl max-w-xl w-full overflow-hidden shadow-2xl p-6 space-y-6 font-mono text-xs">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] text-orange-400 uppercase font-bold">SPACE RESERVATION & VIRTUAL 3D TOUR</span>
                <h3 className="text-lg font-bold text-white">{selectedWorkspace.name}</h3>
              </div>
              <button
                onClick={() => setSelectedWorkspace(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingConfirmed ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center mx-auto border border-orange-400">
                  <Check className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-bold uppercase text-white">RESERVATION PASS GENERATED!</h4>
                <p className="text-gray-300 leading-relaxed">
                  Your Virtual 3D Tour & Pass code <span className="text-orange-400 font-bold">#NX-{Math.floor(10000 + Math.random() * 90000)}</span> for {selectedLocation.name} is confirmed for {bookingDate}. Digital keycard invite sent.
                </p>
                <button
                  onClick={() => setSelectedWorkspace(null)}
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold"
                >
                  Close Confirmation Window
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBookingConfirmed(true);
                }}
                className="space-y-4"
              >
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex justify-between text-gray-300">
                    <span>Selected Location:</span>
                    <span className="text-white font-bold">{selectedLocation.name}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Tier Price:</span>
                    <span className="text-orange-400 font-bold">
                      ${billingCycle === 'monthly' ? selectedWorkspace.priceMonthly : selectedWorkspace.priceDaily} / {billingCycle === 'monthly' ? 'month' : 'day'}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-gray-400">Team Size ({teamSizeInput} Members)</label>
                    <input
                      type="range"
                      min="1"
                      max="20"
                      value={teamSizeInput}
                      onChange={(e) => setTeamSizeInput(Number(e.target.value))}
                      className="w-full accent-orange-400 cursor-pointer"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-gray-400">Start Date / Tour Date</label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <input
                    type="text"
                    required
                    placeholder="Company / Member Full Name"
                    defaultValue="Aura Innovations Inc."
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Work Email Address"
                    defaultValue="contact@aurainnovations.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-orange-400 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-orange-300 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>CONFIRM TOUR & WORKSPACE PASS</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function WorkspaceCard({ workspace, billingCycle, onSelect }) {
  const price = billingCycle === 'monthly' ? workspace.priceMonthly : workspace.priceDaily;

  return (
    <div className="group rounded-3xl bg-white/5 border border-white/10 overflow-hidden hover:border-orange-500/40 transition-all duration-300 flex flex-col justify-between shadow-lg">
      <div className="relative h-48 overflow-hidden bg-black">
        <img
          src={workspace.img}
          alt={workspace.name}
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-orange-400 text-[10px] font-mono font-bold uppercase">
          {workspace.badge}
        </span>
      </div>

      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between font-mono">
        <div>
          <span className="text-[10px] text-gray-400 uppercase">{workspace.teamSize}</span>
          <h3 className="text-base font-bold group-hover:text-orange-400 transition-colors">{workspace.name}</h3>
          <p className="text-xs text-gray-400 mt-1 line-clamp-2 font-light">{workspace.desc}</p>
        </div>

        {/* Feature Checkmarks */}
        <div className="space-y-1.5 py-3 border-t border-white/10 text-xs text-gray-300">
          {workspace.features.map((feat, i) => (
            <div key={i} className="flex items-center gap-2 text-[11px]">
              <Check className="w-3.5 h-3.5 text-orange-400 shrink-0" />
              <span className="truncate">{feat}</span>
            </div>
          ))}
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <div>
            <span className="text-2xl font-black text-orange-400">${price}</span>
            <span className="text-[10px] text-gray-400 block">/{billingCycle === 'monthly' ? 'month' : 'day'}</span>
          </div>

          <button
            onClick={onSelect}
            className="px-4 py-2.5 rounded-xl bg-orange-400 hover:bg-orange-300 text-black font-bold text-xs uppercase tracking-wider transition-all"
          >
            Select Space
          </button>
        </div>
      </div>
    </div>
  );
}
