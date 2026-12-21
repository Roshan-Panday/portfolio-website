import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  Home,
  Building,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Sliders,
  Plus,
  Minus,
  X,
  Phone,
  Mail,
  ChevronRight,
  Award
} from 'lucide-react';

const DEFAULT_CLEANING_FALLBACK =
  'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&q=80&auto=format&fit=crop';

const SERVICES_CATEGORIES = [
  {
    id: 'residential',
    name: 'Residential Deep Clean',
    baseSqftRate: 0.12,
    icon: Home,
    image: 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&q=80&auto=format&fit=crop',
    description: 'Thorough sanitation of living areas, kitchen appliances, scrubbing tiles, and dust removal.'
  },
  {
    id: 'commercial',
    name: 'Commercial Office Care',
    baseSqftRate: 0.09,
    icon: Building,
    image: 'https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?w=1200&q=80&auto=format&fit=crop',
    description: 'Nightly or weekly corporate desk cleaning, trash removal, restroom disinfection, and floor polish.'
  },
  {
    id: 'movein',
    name: 'Move-In / Move-Out Polish',
    baseSqftRate: 0.15,
    icon: Sparkles,
    image: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=1200&q=80&auto=format&fit=crop',
    description: 'Top-to-bottom white glove treatment including cabinets inside, baseboards, and deep carpet steam.'
  },
  {
    id: 'post-con',
    name: 'Post-Construction Cleanup',
    baseSqftRate: 0.18,
    icon: ShieldCheck,
    image: 'https://images.unsplash.com/photo-1628177142898-93e36e4e3a50?w=1200&q=80&auto=format&fit=crop',
    description: 'Heavy drywall dust extraction, paint overspray removal, window sticker scraping, and debris removal.'
  }
];

const ADDONS = [
  { id: 'oven', name: 'Inside Oven Deep Scrub', price: 35 },
  { id: 'fridge', name: 'Refrigerator Sanitization', price: 30 },
  { id: 'windows', name: 'Exterior Window Glass Polish', price: 45 },
  { id: 'fogging', name: 'Hospital-Grade Disinfection Fogging', price: 60 }
];

export default function CleaningServicesTemplate({ onClose }) {
  // Estimator State
  const [selectedCategory, setSelectedCategory] = useState(SERVICES_CATEGORIES[0]);
  const [sqft, setSqft] = useState(1800);
  const [bedrooms, setBedrooms] = useState(3);
  const [bathrooms, setBathrooms] = useState(2);
  const [selectedAddons, setSelectedAddons] = useState(['oven']);
  const [frequency, setFrequency] = useState('one-time'); // 'one-time', 'weekly', 'bi-weekly'

  // Booking Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [bookingDate, setBookingDate] = useState('2026-09-18');
  const [bookingTime, setBookingTime] = useState(' Morning (8am - 12pm)');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [clientAddress, setClientAddress] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [bookingRef, setBookingRef] = useState('');

  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_CLEANING_FALLBACK;
  };

  // Instant Quote Calculation
  const estimatedPrice = useMemo(() => {
    const sqftCost = sqft * selectedCategory.baseSqftRate;
    const roomCost = bedrooms * 20 + bathrooms * 25;
    const addonCost = selectedAddons.reduce((acc, id) => {
      const a = ADDONS.find((item) => item.id === id);
      return acc + (a ? a.price : 0);
    }, 0);

    const baseTotal = sqftCost + roomCost + addonCost;
    let discount = 0;
    if (frequency === 'weekly') discount = 0.2;
    else if (frequency === 'bi-weekly') discount = 0.15;

    const finalTotal = Math.max(90, Math.round(baseTotal * (1 - discount)));

    return {
      baseTotal: Math.round(baseTotal),
      discountPercent: Math.round(discount * 100),
      finalTotal
    };
  }, [selectedCategory, sqft, bedrooms, bathrooms, selectedAddons, frequency]);

  const toggleAddon = (id) => {
    if (selectedAddons.includes(id)) {
      setSelectedAddons(selectedAddons.filter((a) => a !== id));
    } else {
      setSelectedAddons([...selectedAddons, id]);
    }
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!clientName || !clientPhone) return;
    setBookingRef('CLEAN-' + Math.floor(100000 + Math.random() * 900000));
    setIsConfirmed(true);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative selection:bg-sky-500 selection:text-white"
      style={{
        backgroundColor: 'var(--bg, #080d1a)',
        color: 'var(--text, #f8fafc)'
      }}
    >
      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-slate-950/90 backdrop-blur-md border-b border-sky-500/20 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-400 to-blue-600 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-sky-500/20">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wider text-white">SPARKLEPRO</h1>
            <p className="text-[10px] font-mono tracking-widest text-sky-400 uppercase">Facility Services & Cleaning</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-xs font-medium text-slate-300">
          <a href="#estimator" className="hover:text-sky-400 transition-colors">Cost Estimator</a>
          <a href="#services" className="hover:text-sky-400 transition-colors">Our Services</a>
          <a href="#guarantee" className="hover:text-sky-400 transition-colors">Guarantee</a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setIsModalOpen(true);
              setIsConfirmed(false);
            }}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 transition-all shadow-md shadow-sky-500/20"
          >
            Book Cleaning Now
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 transition-colors"
              title="Close Template"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[480px] flex items-center justify-center overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-[#080d1a]">
        <div className="absolute inset-0 z-0 opacity-40">
          <img
            src="https://images.unsplash.com/photo-1581578731548-c64695cc6952?w=1200&q=80&auto=format&fit=crop"
            alt="Clean Living Room"
            onError={(e) => handleImageError(e, DEFAULT_CLEANING_FALLBACK)}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#080d1a] via-[#080d1a]/80 to-transparent" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center space-y-5 py-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-sky-400/40 bg-sky-500/10 text-sky-300 text-xs font-mono tracking-widest uppercase">
            <ShieldCheck className="w-3.5 h-3.5" /> 100% Bonded & Insured Professional Staff
          </div>
          <h2 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
            Spotless Workspaces & <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-teal-200 to-blue-400">
              Pristine Residential Homes
            </span>
          </h2>
          <p className="max-w-xl mx-auto text-xs sm:text-sm text-slate-300 font-light leading-relaxed">
            Experience eco-friendly deep cleaning with background-checked crews, hospital-grade equipment, and a 100% satisfaction re-clean guarantee.
          </p>
        </div>
      </section>

      {/* Main Interactive Cost Estimator */}
      <section id="estimator" className="max-w-6xl mx-auto px-4 lg:px-8 py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-mono text-sky-400 tracking-widest uppercase">INSTANT PRICING WIDGET</span>
          <h3 className="text-2xl sm:text-4xl font-bold text-white">Cleaning Cost Estimator</h3>
          <p className="text-xs sm:text-sm text-slate-400">Select parameters to receive an instant binding price quote</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Controls - Left 7 cols */}
          <div className="lg:col-span-7 space-y-6 bg-slate-900/60 border border-white/10 p-6 sm:p-8 rounded-3xl backdrop-blur-md">
            {/* Category Selector Tabs */}
            <div className="space-y-3">
              <label className="block text-xs font-mono text-sky-400 uppercase tracking-wider">
                1. Service Type
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {SERVICES_CATEGORIES.map((cat) => {
                  const selected = selectedCategory.id === cat.id;
                  const IconComp = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => setSelectedCategory(cat)}
                      className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all ${
                        selected
                          ? 'bg-sky-500/10 border-sky-400 text-white'
                          : 'bg-slate-950/60 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      <IconComp className={`w-5 h-5 ${selected ? 'text-sky-400' : 'text-slate-500'}`} />
                      <div>
                        <div className="text-xs font-bold line-clamp-1">{cat.name}</div>
                        <div className="text-[10px] font-mono text-sky-400">${cat.baseSqftRate}/sqft</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Sqft Slider */}
            <div className="space-y-3 pt-2">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-sky-400 uppercase">2. Property Area ({sqft} sq ft)</span>
                <span className="text-slate-400">500 - 5,000 sq ft</span>
              </div>
              <input
                type="range"
                min="500"
                max="5000"
                step="100"
                value={sqft}
                onChange={(e) => setSqft(parseInt(e.target.value))}
                className="w-full accent-sky-400 cursor-pointer"
              />
            </div>

            {/* Room Counters */}
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-white">Bedrooms</span>
                  <span className="block text-[10px] text-slate-400 font-mono">+$20 / room</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setBedrooms(Math.max(1, bedrooms - 1))}
                    className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center font-bold"
                  >
                    -
                  </button>
                  <span className="font-mono text-sm font-bold text-white px-1">{bedrooms}</span>
                  <button
                    onClick={() => setBedrooms(Math.min(10, bedrooms + 1))}
                    className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center font-bold"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-white">Bathrooms</span>
                  <span className="block text-[10px] text-slate-400 font-mono">+$25 / bath</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setBathrooms(Math.max(1, bathrooms - 1))}
                    className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center font-bold"
                  >
                    -
                  </button>
                  <span className="font-mono text-sm font-bold text-white px-1">{bathrooms}</span>
                  <button
                    onClick={() => setBathrooms(Math.min(10, bathrooms + 1))}
                    className="w-7 h-7 rounded bg-slate-800 hover:bg-slate-700 text-white flex items-center justify-center font-bold"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            {/* Optional Add-ons */}
            <div className="space-y-2 pt-2">
              <label className="block text-xs font-mono text-sky-400 uppercase tracking-wider">
                3. Optional Deep Clean Add-ons
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {ADDONS.map((item) => {
                  const selected = selectedAddons.includes(item.id);
                  return (
                    <div
                      key={item.id}
                      onClick={() => toggleAddon(item.id)}
                      className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                        selected
                          ? 'bg-sky-500/10 border-sky-400 text-white'
                          : 'bg-slate-950 border-white/10 text-slate-400 hover:border-white/20'
                      }`}
                    >
                      <span>{item.name}</span>
                      <span className="font-mono text-sky-400 font-bold">+${item.price}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Recurring Frequency Discount */}
            <div className="space-y-2 pt-2 border-t border-white/10">
              <label className="block text-xs font-mono text-sky-400 uppercase tracking-wider">
                4. Cleaning Frequency Discount
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'one-time', label: 'One-Time' },
                  { id: 'bi-weekly', label: 'Bi-Weekly (-15%)' },
                  { id: 'weekly', label: 'Weekly (-20%)' }
                ].map((f) => {
                  const selected = frequency === f.id;
                  return (
                    <button
                      key={f.id}
                      onClick={() => setFrequency(f.id)}
                      className={`py-2 px-2 rounded-xl border text-center text-xs font-mono transition-all ${
                        selected
                          ? 'bg-sky-500 text-slate-950 font-bold border-sky-400'
                          : 'bg-slate-950 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {f.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Realtime Summary Card - Right 5 cols */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-slate-900 border border-sky-500/30 p-6 rounded-3xl shadow-2xl space-y-6 relative overflow-hidden">
              <div className="border-b border-white/10 pb-4">
                <span className="text-[10px] font-mono text-sky-400 uppercase tracking-widest">ESTIMATED SUMMARY</span>
                <h4 className="text-xl font-bold text-white mt-1">{selectedCategory.name}</h4>
                <p className="text-xs text-slate-400 mt-1">{sqft} sq ft • {bedrooms} Bed / {bathrooms} Bath</p>
              </div>

              <div className="space-y-2.5 text-xs font-mono">
                <div className="flex justify-between text-slate-400">
                  <span>Base Rate:</span>
                  <span className="text-white">${Math.round(sqft * selectedCategory.baseSqftRate)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Room Additions:</span>
                  <span className="text-white">${bedrooms * 20 + bathrooms * 25}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Add-ons:</span>
                  <span className="text-white">
                    ${selectedAddons.reduce((acc, id) => acc + (ADDONS.find((a) => a.id === id)?.price || 0), 0)}
                  </span>
                </div>

                {estimatedPrice.discountPercent > 0 && (
                  <div className="flex justify-between text-sky-400 font-bold">
                    <span>Frequency Savings:</span>
                    <span>-{estimatedPrice.discountPercent}% OFF</span>
                  </div>
                )}

                <div className="border-t border-white/10 pt-3 flex justify-between items-baseline">
                  <span className="text-sm font-bold text-white font-sans">Final Price Quote:</span>
                  <span className="text-3xl font-bold text-sky-400">${estimatedPrice.finalTotal}</span>
                </div>
              </div>

              <button
                onClick={() => {
                  setIsModalOpen(true);
                  setIsConfirmed(false);
                }}
                className="w-full py-3.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-sky-500/20 flex items-center justify-center gap-2"
              >
                Schedule This Cleaning <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Calendar Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-slate-900 border border-sky-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {!isConfirmed ? (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-sky-400 tracking-widest uppercase">SCHEDULE APPOINTMENT</span>
                  <h3 className="text-xl font-bold text-white">Select Date & Address</h3>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Service Date</label>
                    <input
                      type="date"
                      value={bookingDate}
                      onChange={(e) => setBookingDate(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Arrival Window</label>
                    <select
                      value={bookingTime}
                      onChange={(e) => setBookingTime(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                    >
                      <option value="Morning (8am - 12pm)">Morning (8am - 12pm)</option>
                      <option value="Afternoon (12pm - 4pm)">Afternoon (12pm - 4pm)</option>
                      <option value="Evening (4pm - 8pm)">Evening (4pm - 8pm)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Contact Name *</label>
                  <input
                    type="text"
                    required
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Elena Rostova"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Phone Number *</label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+1 (555) 432-1098"
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Email</label>
                    <input
                      type="email"
                      value={clientEmail}
                      onChange={(e) => setClientEmail(e.target.value)}
                      placeholder="elena@domain.com"
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Property Address</label>
                  <input
                    type="text"
                    value={clientAddress}
                    onChange={(e) => setClientAddress(e.target.value)}
                    placeholder="1200 Horizon Way, Apt 14A"
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-sky-400"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-sky-500/20"
                >
                  Confirm Cleaning Appointment (${estimatedPrice.finalTotal})
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-sky-500/20 text-sky-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-bold text-white">Cleaning Scheduled!</h3>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  Our bonded crew leader will confirm arrival via phone. Ref: <span className="text-sky-400 font-mono font-bold">{bookingRef}</span>.
                </p>
                <div className="p-3 rounded-xl bg-slate-950 text-xs font-mono text-slate-300 text-left space-y-1 border border-white/10">
                  <div>Client: {clientName}</div>
                  <div>Service: {selectedCategory.name}</div>
                  <div>Date: {bookingDate} ({bookingTime})</div>
                  <div>Final Amount: ${estimatedPrice.finalTotal}</div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950 py-10 px-4 text-center text-xs text-slate-500 space-y-2">
        <p className="font-sans text-slate-400">SparklePro Facility Services — Commercial & Residential Care</p>
        <p className="font-mono text-[10px]">© 2026 SparklePro Inc. All rights reserved.</p>
      </footer>
    </div>
  );
}
