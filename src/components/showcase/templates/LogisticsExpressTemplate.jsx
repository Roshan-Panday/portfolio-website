import React, { useState } from 'react';
import {
  Truck,
  Package,
  Globe,
  MapPin,
  Search,
  CheckCircle2,
  Clock,
  Navigation,
  Calculator,
  ShieldCheck,
  Plane,
  Anchor,
  X,
  ChevronRight,
  ArrowRight,
  Info,
  Layers,
  Box
} from 'lucide-react';

const handleImageError = (e, fallbackSrc) => {
  e.target.onerror = null;
  e.target.src =
    fallbackSrc ||
    'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80&auto=format&fit=crop';
};

const MOCK_TRACKING_DATA = {
  'SW-9982-X7': {
    id: 'SW-9982-X7',
    status: 'In Transit',
    origin: 'Frankfurt Hub (EDDF), Germany',
    destination: 'New York JFK Airport, USA',
    carrier: 'SWIFT Air Cargo Express',
    estDelivery: 'Tomorrow by 2:00 PM',
    weight: '14.2 kg',
    currentLocation: 'Over Atlantic Waypoint 44°N',
    progressPercent: 65,
    milestones: [
      { step: 'Order Processed & Manifested', time: 'Aug 09, 08:30 AM', done: true, location: 'Frankfurt, DE' },
      { step: 'Loaded on Flight SW-8802', time: 'Aug 09, 02:15 PM', done: true, location: 'Frankfurt Airport' },
      { step: 'In Transit (Transatlantic Air)', time: 'Aug 10, 06:40 AM', done: true, location: 'Air Freight Route' },
      { step: 'Customs Clearance & Inspection', time: 'Est. Aug 10, 11:00 AM', done: false, location: 'JFK Cargo Hub' },
      { step: 'Out for Local Courier Delivery', time: 'Est. Aug 11, 08:00 AM', done: false, location: 'New York, NY' },
      { step: 'Delivered to Recipient', time: 'Est. Aug 11, 02:00 PM', done: false, location: 'Destination' }
    ]
  },
  'SW-4410-A9': {
    id: 'SW-4410-A9',
    status: 'Out for Delivery',
    origin: 'Los Angeles Port, USA',
    destination: 'Seattle Regional Hub, WA',
    carrier: 'SWIFT Ground Fleet',
    estDelivery: 'Today by 5:30 PM',
    weight: '4.8 kg',
    currentLocation: 'District 4 Delivery Truck #104',
    progressPercent: 88,
    milestones: [
      { step: 'Package Received at Facility', time: 'Aug 08, 10:00 AM', done: true, location: 'Los Angeles, CA' },
      { step: 'Interstate Transit Completed', time: 'Aug 09, 11:30 PM', done: true, location: 'Seattle Sorting Hub' },
      { step: 'Loaded on Courier Van', time: 'Aug 10, 07:15 AM', done: true, location: 'Seattle West' },
      { step: 'Out for Local Courier Delivery', time: 'Aug 10, 08:00 AM', done: true, location: 'Seattle, WA' },
      { step: 'Delivered to Recipient', time: 'Pending Arrival', done: false, location: 'Destination' }
    ]
  }
};

const GLOBAL_HUBS = [
  { name: 'Frankfurt Air Hub (FRA)', region: 'Europe', status: 'Operational (100%)', capacity: '120k T/day' },
  { name: 'Singapore Changi Cargo (SIN)', region: 'Asia Pacific', status: 'Operational (100%)', capacity: '180k T/day' },
  { name: 'Chicago O’Hare Logistics (ORD)', region: 'North America', status: 'Operational (98%)', capacity: '140k T/day' },
  { name: 'Dubai Cargo Mega-Terminal (DXB)', region: 'Middle East', status: 'Operational (100%)', capacity: '210k T/day' },
  { name: 'Tokyo Narita Hub (NRT)', region: 'East Asia', status: 'Operational (99%)', capacity: '95k T/day' }
];

export default function LogisticsExpressTemplate({ onClose }) {
  const [trackingInput, setTrackingInput] = useState('SW-9982-X7');
  const [activeTracking, setActiveTracking] = useState(MOCK_TRACKING_DATA['SW-9982-X7']);
  const [searchError, setSearchError] = useState(false);

  // Calculator State
  const [calcOrigin, setCalcOrigin] = useState('United States');
  const [calcDest, setCalcDest] = useState('Germany');
  const [calcWeight, setCalcWeight] = useState(12);
  const [calcSpeed, setCalcSpeed] = useState('express');
  const [calcAddons, setCalcAddons] = useState({
    insurance: true,
    signature: false,
    eco: true
  });

  // Modal State
  const [hubsModalOpen, setHubsModalOpen] = useState(false);

  const handleTrackingSearch = (e) => {
    e.preventDefault();
    const query = trackingInput.trim().toUpperCase();
    if (MOCK_TRACKING_DATA[query]) {
      setActiveTracking(MOCK_TRACKING_DATA[query]);
      setSearchError(false);
    } else {
      // Dynamic fallback for custom tracking numbers
      const generated = {
        id: query || 'SW-8812-C3',
        status: 'In Transit',
        origin: 'Central Origin Warehouse',
        destination: 'Destination Regional Center',
        carrier: 'SWIFT Freight Logistics',
        estDelivery: 'Estimated in 2 Days',
        weight: `${calcWeight} kg`,
        currentLocation: 'Sorting Facility Hub B',
        progressPercent: 50,
        milestones: [
          { step: 'Order Created & Dispatched', time: 'Today 09:00 AM', done: true, location: 'Origin Hub' },
          { step: 'In Transit to Regional Station', time: 'Today 01:00 PM', done: true, location: 'Highway Logistics' },
          { step: 'Out for Local Delivery', time: 'Tomorrow 09:00 AM', done: false, location: 'Local Distribution' },
          { step: 'Delivered', time: 'Pending Arrival', done: false, location: 'Recipient Address' }
        ]
      };
      setActiveTracking(generated);
      setSearchError(false);
    }
  };

  // Dynamic Price Calculation
  const calculateCost = () => {
    let baseRate = calcWeight * 4.5;
    if (calcSpeed === 'express') baseRate *= 1.8;
    if (calcSpeed === 'priority') baseRate *= 2.5;

    if (calcAddons.insurance) baseRate += 15;
    if (calcAddons.signature) baseRate += 8;
    if (calcAddons.eco) baseRate += 5;

    return baseRate.toFixed(2);
  };

  const getEstimatedDays = () => {
    if (calcSpeed === 'ground') return '4 - 6 Business Days';
    if (calcSpeed === 'express') return '2 - 3 Business Days';
    return '24 - 36 Hours Priority Air';
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative overflow-x-hidden selection:bg-orange-500 selection:text-slate-950"
      style={{
        backgroundColor: 'var(--bg, #0b0f19)',
        color: 'var(--text, #f0f4f8)'
      }}
    >
      {/* Header Bar */}
      <header className="sticky top-0 z-30 bg-[#0b0f19]/90 backdrop-blur-md border-b border-orange-500/20 px-4 lg:px-8 py-3.5">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-400 flex items-center justify-center text-slate-950 shadow-lg shadow-orange-500/20 font-black">
              <Truck className="w-6 h-6" />
            </div>
            <div>
              <span className="text-xl font-black tracking-tight text-white uppercase">
                SWIFT Cargo
              </span>
              <span className="text-[10px] text-orange-400 font-mono block -mt-1 tracking-widest uppercase">
                Global Express & Freight
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold tracking-wider text-slate-300 uppercase font-mono">
            <a href="#tracker" className="hover:text-orange-400 transition">Package Tracker</a>
            <a href="#calculator" className="hover:text-orange-400 transition">Rate Calculator</a>
            <a href="#services" className="hover:text-orange-400 transition">Freight Modes</a>
            <button onClick={() => setHubsModalOpen(true)} className="hover:text-orange-400 transition">
              Global Hubs
            </button>
          </nav>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setHubsModalOpen(true)}
              className="bg-orange-500 hover:bg-orange-400 text-slate-950 px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 shadow-lg shadow-orange-500/20 transition active:scale-95 uppercase tracking-wide"
            >
              <Globe className="w-4 h-4" /> Network Status
            </button>
            {onClose && (
              <button
                onClick={onClose}
                className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Hero Tracking Banner Section */}
      <section id="tracker" className="relative py-16 lg:py-24 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-orange-500/10 border border-orange-500/30 text-orange-400 text-xs font-mono">
              <ShieldCheck className="w-4 h-4" /> ISO 9001 Logistics Certified • Real-Time GPS Stream
            </div>

            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-none uppercase">
              Next-Gen <br />
              <span className="bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-400 bg-clip-text text-transparent">
                Freight & Cargo
              </span>
            </h1>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Track global shipments with real-time waypoint telemetry, customs automation, and air/sea cargo routing across 190+ countries.
            </p>

            {/* Interactive Tracking ID Lookup Input Box */}
            <div className="p-2 rounded-2xl bg-slate-900/90 border border-orange-500/30 shadow-2xl max-w-xl">
              <form onSubmit={handleTrackingSearch} className="flex items-center gap-2">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-orange-400" />
                  <input
                    type="text"
                    value={trackingInput}
                    onChange={(e) => setTrackingInput(e.target.value)}
                    placeholder="Enter Tracking ID (e.g. SW-9982-X7)"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm font-mono text-white focus:outline-none focus:border-orange-400 uppercase tracking-wider"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold px-6 py-3 rounded-xl text-xs uppercase tracking-wider transition shadow-lg shadow-orange-500/20 shrink-0"
                >
                  Track Package
                </button>
              </form>
              <div className="flex items-center gap-4 mt-2 px-3 py-1 text-[11px] font-mono text-slate-400">
                <span>Try Sample IDs:</span>
                <button
                  onClick={() => {
                    setTrackingInput('SW-9982-X7');
                    setActiveTracking(MOCK_TRACKING_DATA['SW-9982-X7']);
                  }}
                  className="text-orange-400 hover:underline"
                >
                  SW-9982-X7 (Air)
                </button>
                <button
                  onClick={() => {
                    setTrackingInput('SW-4410-A9');
                    setActiveTracking(MOCK_TRACKING_DATA['SW-4410-A9']);
                  }}
                  className="text-amber-400 hover:underline"
                >
                  SW-4410-A9 (Ground)
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 relative">
            <div className="relative rounded-3xl overflow-hidden border border-orange-500/20 shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80&auto=format&fit=crop"
                alt="Cargo Ship & Logistics Container Port"
                onError={handleImageError}
                className="w-full h-[380px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f19] via-transparent to-transparent"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Package Timeline & Status Dashboard */}
      {activeTracking && (
        <section className="py-12 px-4 lg:px-8 max-w-7xl mx-auto">
          <div className="bg-slate-900/90 border border-orange-500/30 rounded-3xl p-6 lg:p-8 shadow-2xl space-y-8">
            {/* Header Telemetry */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-6">
              <div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono text-orange-400 bg-orange-500/10 px-2.5 py-1 rounded-full border border-orange-500/30 uppercase font-bold">
                    ID: {activeTracking.id}
                  </span>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30 uppercase font-bold">
                    {activeTracking.status}
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white mt-2">
                  {activeTracking.origin} <span className="text-orange-400">→</span> {activeTracking.destination}
                </h2>
              </div>

              <div className="text-left md:text-right font-mono text-xs text-slate-300 space-y-1">
                <div>
                  Est. Delivery: <span className="text-orange-400 font-bold text-sm">{activeTracking.estDelivery}</span>
                </div>
                <div className="text-slate-400">Carrier: {activeTracking.carrier} • Weight: {activeTracking.weight}</div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-mono text-slate-400">
                <span>Shipment Telemetry Progress</span>
                <span className="text-orange-400 font-bold">{activeTracking.progressPercent}%</span>
              </div>
              <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 via-amber-400 to-yellow-400 rounded-full transition-all duration-1000 shadow-md shadow-orange-500/50"
                  style={{ width: `${activeTracking.progressPercent}%` }}
                ></div>
              </div>
            </div>

            {/* Timeline Milestones Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {activeTracking.milestones.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-4 rounded-2xl border text-xs space-y-2 transition ${
                    m.done
                      ? 'bg-slate-950 border-orange-500/40 text-white'
                      : 'bg-slate-950/40 border-slate-800 text-slate-500'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                      Step 0{idx + 1}
                    </span>
                    {m.done ? (
                      <CheckCircle2 className="w-4 h-4 text-orange-400" />
                    ) : (
                      <Clock className="w-4 h-4 text-slate-600" />
                    )}
                  </div>
                  <h4 className="font-bold">{m.step}</h4>
                  <p className="text-[11px] font-mono text-slate-400">{m.time}</p>
                  <p className="text-[10px] font-mono text-orange-300">{m.location}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Freight Cost & Delivery Calculator */}
      <section id="calculator" className="py-16 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <div>
              <span className="text-xs font-mono text-orange-400 uppercase tracking-widest block mb-1">
                Instant Freight Quote
              </span>
              <h2 className="text-3xl font-extrabold text-white uppercase">
                Shipping Cost Calculator
              </h2>
              <p className="text-slate-400 text-sm mt-2">
                Configure origin, destination, payload weight, and transit priority to generate immediate freight quotes.
              </p>
            </div>

            {/* Calculator Controls Form */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">Origin Country</label>
                  <select
                    value={calcOrigin}
                    onChange={(e) => setCalcOrigin(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-orange-400"
                  >
                    <option value="United States">United States</option>
                    <option value="Germany">Germany</option>
                    <option value="Singapore">Singapore</option>
                    <option value="Japan">Japan</option>
                    <option value="United Kingdom">United Kingdom</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-mono text-slate-300 mb-1">Destination Country</label>
                  <select
                    value={calcDest}
                    onChange={(e) => setCalcDest(e.target.value)}
                    className="w-full p-3 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-orange-400"
                  >
                    <option value="Germany">Germany</option>
                    <option value="United States">United States</option>
                    <option value="Singapore">Singapore</option>
                    <option value="Australia">Australia</option>
                    <option value="Brazil">Brazil</option>
                  </select>
                </div>
              </div>

              {/* Weight Slider */}
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Package Payload Weight:</span>
                  <span className="text-orange-400 font-bold text-sm">{calcWeight} kg</span>
                </div>
                <input
                  type="range"
                  min="0.5"
                  max="100"
                  step="0.5"
                  value={calcWeight}
                  onChange={(e) => setCalcWeight(parseFloat(e.target.value))}
                  className="w-full accent-orange-500 cursor-pointer"
                />
              </div>

              {/* Speed Mode Selector */}
              <div className="space-y-2">
                <label className="block text-xs font-mono text-slate-300">Transit Priority Tier</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'ground', label: 'Ground Freight', icon: Truck },
                    { id: 'express', label: 'Air Express', icon: Plane },
                    { id: 'priority', label: 'Priority VIP', icon: Navigation }
                  ].map((tier) => {
                    const IconC = tier.icon;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setCalcSpeed(tier.id)}
                        className={`p-3 rounded-xl border text-xs font-bold flex flex-col items-center gap-1.5 transition ${
                          calcSpeed === tier.id
                            ? 'bg-orange-500/20 border-orange-500 text-orange-400 shadow-md shadow-orange-500/10'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                        }`}
                      >
                        <IconC className="w-4 h-4" />
                        <span>{tier.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Addons */}
              <div className="space-y-2 pt-2 border-t border-slate-800 text-xs text-slate-300 font-mono">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={calcAddons.insurance}
                    onChange={(e) => setCalcAddons({ ...calcAddons, insurance: e.target.checked })}
                    className="accent-orange-500"
                  />
                  <span>Full Cargo Loss Insurance (+$15.00)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={calcAddons.signature}
                    onChange={(e) => setCalcAddons({ ...calcAddons, signature: e.target.checked })}
                    className="accent-orange-500"
                  />
                  <span>Adult Direct Signature Required (+$8.00)</span>
                </label>
              </div>
            </div>
          </div>

          {/* Calculator Output Quote Card */}
          <div className="lg:col-span-6">
            <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-orange-500/40 rounded-3xl p-8 shadow-2xl relative space-y-6">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4">
                <span className="text-xs font-mono uppercase text-orange-400 font-bold">Estimated Quote Summary</span>
                <span className="text-xs font-mono text-slate-400">Ref: SW-CALC-88</span>
              </div>

              <div className="space-y-4 font-mono text-sm">
                <div className="flex justify-between">
                  <span className="text-slate-400">Route:</span>
                  <span className="text-white font-bold">{calcOrigin} → {calcDest}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Weight:</span>
                  <span className="text-white">{calcWeight} kg</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Transit Duration:</span>
                  <span className="text-amber-400 font-bold">{getEstimatedDays()}</span>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 text-center space-y-2">
                <span className="text-xs text-slate-400 uppercase font-mono tracking-wider block">
                  Total Estimated Rate
                </span>
                <div className="text-4xl md:text-5xl font-black text-white font-mono">
                  ${calculateCost()} <span className="text-xs text-slate-400 font-normal">USD</span>
                </div>
              </div>

              <button
                onClick={() => alert(`Freight order initiated for $${calculateCost()} USD.`)}
                className="w-full bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold py-4 rounded-2xl text-xs uppercase tracking-wider shadow-xl shadow-orange-500/25 transition"
              >
                Book Shipping Waybill Now
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services" className="py-16 px-4 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center space-y-2 mb-12">
          <span className="text-xs font-mono text-orange-400 uppercase tracking-widest">Freight Solutions</span>
          <h2 className="text-3xl font-black text-white uppercase">Multi-Modal Logistics Services</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { title: 'Air Cargo Priority', icon: Plane, desc: 'Next-flight-out express delivery for urgent pharmaceutical and electronics cargo.', img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=1200&q=80&auto=format&fit=crop' },
            { title: 'Ocean Freight FCL/LCL', icon: Anchor, desc: 'Full-container and less-than-container ocean shipping across global maritime ports.', img: 'https://images.unsplash.com/photo-1553413077-190dd305871c?w=1200&q=80&auto=format&fit=crop' },
            { title: 'Overland Fleet Logistics', icon: Truck, desc: 'Temperature-controlled refrigerated trucking and regional warehousing networks.', img: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=1200&q=80&auto=format&fit=crop' }
          ].map((item, idx) => {
            const IconComponent = item.icon;
            return (
              <div key={idx} className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden shadow-lg group hover:border-orange-500/40 transition">
                <div className="h-48 overflow-hidden relative">
                  <img src={item.img} alt={item.title} onError={handleImageError} className="w-full h-full object-cover group-hover:scale-105 transition duration-500" />
                  <div className="absolute top-3 left-3 bg-slate-950/80 p-2 rounded-xl border border-white/10 text-orange-400">
                    <IconComponent className="w-5 h-5" />
                  </div>
                </div>
                <div className="p-6 space-y-2">
                  <h3 className="text-lg font-bold text-white uppercase">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-950 py-12 px-4 lg:px-8 mt-16 font-mono">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-orange-400" />
              <span className="font-black text-lg text-white font-sans uppercase">SWIFT Cargo</span>
            </div>
            <p className="text-slate-400 leading-relaxed">
              Global express freight, supply chain orchestration, and real-time package telemetry.
            </p>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 uppercase text-orange-400">Express Desk</h4>
            <ul className="space-y-1 text-slate-400">
              <li>Air Waybill Issuance</li>
              <li>Customs Brokerage</li>
              <li>Cold Chain Telemetry</li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 uppercase text-orange-400">Global Dispatch</h4>
            <div className="space-y-1 text-slate-400">
              <p>USA: +1 (800) 555-CARGO</p>
              <p>Europe: +49 (69) 555-SWIFT</p>
              <p>Asia: +65 6555-FREIGHT</p>
            </div>
          </div>

          <div>
            <h4 className="font-bold text-white mb-3 uppercase text-orange-400">Operational Compliance</h4>
            <p className="text-slate-400">IATA Cargo Agent • FMC Licensed Ocean Transportation Intermediary.</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto border-t border-slate-900 mt-8 pt-6 text-center text-[11px] text-slate-500">
          © 2026 SWIFT Cargo Express. All Rights Reserved. React Interactive Showcase Template.
        </div>
      </footer>

      {/* Global Hubs Overlay Modal */}
      {hubsModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 font-sans">
          <div className="bg-slate-900 border border-orange-500/30 rounded-3xl max-w-2xl w-full p-6 md:p-8 relative shadow-2xl text-white space-y-6">
            <button
              onClick={() => setHubsModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 rounded-full bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-xs font-mono text-orange-400 uppercase tracking-widest">Global Telemetry Map</span>
              <h3 className="text-2xl font-black text-white uppercase mt-1">SWIFT Freight Hub Network</h3>
            </div>

            <div className="space-y-3 font-mono text-xs">
              {GLOBAL_HUBS.map((hub, idx) => (
                <div key={idx} className="p-4 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-white text-sm font-sans">{hub.name}</h4>
                    <p className="text-slate-400 text-[11px]">{hub.region} • Daily Capacity: {hub.capacity}</p>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                    {hub.status}
                  </span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setHubsModalOpen(false)}
              className="w-full bg-orange-500 hover:bg-orange-400 text-slate-950 font-extrabold py-3 rounded-xl text-xs uppercase tracking-wider transition"
            >
              Close Network Status
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
