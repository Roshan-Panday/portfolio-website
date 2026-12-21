import React, { useState } from 'react';
import {
  Home,
  Search,
  Filter,
  MapPin,
  Bed,
  Bath,
  Maximize2,
  Car,
  Heart,
  Calendar,
  Clock,
  User,
  Mail,
  Phone,
  Check,
  ChevronRight,
  Calculator,
  X,
  Sparkles,
  Camera,
  Layers,
  ArrowRight,
  Star
} from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80&auto=format&fit=crop';

const handleImageError = (e) => {
  e.target.onerror = null;
  e.target.src = FALLBACK_IMAGE;
};

const PROPERTIES = [
  {
    id: 'prop-1',
    title: 'The Modern Monolith Oceanfront Sanctuary',
    type: 'Villa',
    location: 'Malibu, California',
    price: 12500000,
    beds: 5,
    baths: 6,
    sqft: 7800,
    garage: 4,
    badge: 'Waterfront',
    img: 'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80&auto=format&fit=crop'
    ],
    desc: 'Architectural masterpiece designed with floor-to-ceiling glass, private infinity pool, subterranean wine cellar, and private beach access.'
  },
  {
    id: 'prop-2',
    title: 'Crown Penthouse at Skyline Tower',
    type: 'Penthouse',
    location: 'TriBeCa, New York',
    price: 18900000,
    beds: 4,
    baths: 5,
    sqft: 6400,
    garage: 2,
    badge: 'Exclusive',
    img: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&q=80&auto=format&fit=crop'
    ],
    desc: 'Top-floor triplex pent-residence offering 360-degree views of Manhattan, private rooftop plunge pool, and direct elevator entry.'
  },
  {
    id: 'prop-3',
    title: 'Aethelgard Alpine Luxury Retreat',
    type: 'Estate',
    location: 'Aspen, Colorado',
    price: 9800000,
    beds: 6,
    baths: 7,
    sqft: 8900,
    garage: 3,
    badge: 'Mountain View',
    img: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop'
    ],
    desc: 'Timber and granite ski-in/ski-out chalet equipped with outdoor heated pool, spa sauna room, and custom hearth fireplaces.'
  },
  {
    id: 'prop-4',
    title: 'The Glass Pavilion at Crestview',
    type: 'Villa',
    location: 'Beverly Hills, CA',
    price: 14200000,
    beds: 5,
    baths: 6,
    sqft: 7200,
    garage: 6,
    badge: 'Price Drop',
    img: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80&auto=format&fit=crop'
    ],
    desc: 'Secluded gated estate boasting zero-edge swimming lagoon, automotive collector showroom, and smart home automation.'
  },
  {
    id: 'prop-5',
    title: 'Waterfront Modern Townhome',
    type: 'Townhouse',
    location: 'Miami Beach, FL',
    price: 6750000,
    beds: 3,
    baths: 4,
    sqft: 4200,
    garage: 2,
    badge: 'New Listing',
    img: 'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1600565193348-f74bd3c7ccdf?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80&auto=format&fit=crop'
    ],
    desc: 'Boutique waterfront residence with private yacht slip, outdoor summer kitchen, and private rooftop lounge.'
  },
  {
    id: 'prop-6',
    title: 'The Sky Sanctuary Duplex',
    type: 'Penthouse',
    location: 'Downtown Chicago, IL',
    price: 8400000,
    beds: 4,
    baths: 4,
    sqft: 5100,
    garage: 2,
    badge: 'Featured',
    img: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80&auto=format&fit=crop',
    gallery: [
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80&auto=format&fit=crop',
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80&auto=format&fit=crop'
    ],
    desc: 'Unmatched lakefront views from a custom double-height penthouse with marble fireplace and private terrace.'
  }
];

const PROPERTY_TYPES = ['All', 'Villa', 'Penthouse', 'Estate', 'Townhouse'];
const LOCATIONS = ['All Locations', 'Malibu, California', 'TriBeCa, New York', 'Aspen, Colorado', 'Beverly Hills, CA', 'Miami Beach, FL', 'Downtown Chicago, IL'];

export default function RealEstateTemplate({ onClose, isPreview = false }) {
  const [selectedType, setSelectedType] = useState('All');
  const [selectedLocation, setSelectedLocation] = useState('All Locations');
  const [maxPrice, setMaxPrice] = useState(20000000);
  const [minBeds, setMinBeds] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Favorites
  const [favorites, setFavorites] = useState(['prop-1', 'prop-4']);

  // Property Detail Modal
  const [selectedProperty, setSelectedProperty] = useState(null);
  const [activeTab, setActiveTab] = useState('gallery'); // 'gallery' | 'floorplan' | 'calculator' | 'tour'
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);

  // Mortgage Calculator state
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(6.5);
  const [loanTermYears, setLoanTermYears] = useState(30);

  // Tour Booking Form State
  const [tourDate, setTourDate] = useState('2026-08-20');
  const [tourTime, setTourTime] = useState('11:00 AM');
  const [tourType, setTourType] = useState('In-Person');
  const [bookingConfirmed, setBookingConfirmed] = useState(false);

  const toggleFavorite = (id) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const filteredProperties = PROPERTIES.filter((p) => {
    const matchesType = selectedType === 'All' || p.type === selectedType;
    const matchesLoc = selectedLocation === 'All Locations' || p.location === selectedLocation;
    const matchesPrice = p.price <= maxPrice;
    const matchesBeds = p.beds >= minBeds;
    const matchesSearch =
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.location.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesLoc && matchesPrice && matchesBeds && matchesSearch;
  });

  // Calculate Mortgage
  const propertyPrice = selectedProperty ? selectedProperty.price : 10000000;
  const downPaymentAmount = (propertyPrice * downPaymentPercent) / 100;
  const principal = propertyPrice - downPaymentAmount;
  const monthlyInterestRate = interestRate / 100 / 12;
  const numberOfPayments = loanTermYears * 12;
  const monthlyPayment = Math.round(
    (principal *
      (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, numberOfPayments))) /
      (Math.pow(1 + monthlyInterestRate, numberOfPayments) - 1)
  );

  return (
    <div
      className="min-h-screen font-sans transition-colors duration-300 relative text-white"
      style={{ backgroundColor: 'var(--bg, #0b0f19)', color: 'var(--text, #ffffff)' }}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#0b0f19]/85 border-b border-white/10 px-4 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center font-bold">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-widest uppercase font-mono bg-clip-text text-transparent bg-gradient-to-r from-amber-200 via-white to-amber-400">
                ESTATESPHERE LUXURY
              </h1>
              <p className="text-[10px] text-gray-400 font-mono">ARCHITECTURAL ESTATES & WATERFRONT VILLAS</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-gray-300">
              <Heart className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span>Saved ({favorites.length})</span>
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

      {/* Hero Search Banner */}
      <section className="relative py-16 md:py-24 px-4 lg:px-8 overflow-hidden border-b border-white/10">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1613977257363-707ba9348227?w=1200&q=80&auto=format&fit=crop"
            alt="Estate Hero"
            onError={handleImageError}
            className="w-full h-full object-cover filter brightness-40"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0b0f19]/60 via-[#0b0f19]/80 to-[#0b0f19]" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto space-y-8 text-center">
          <div className="space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-mono text-xs font-bold uppercase tracking-widest">
              EXCLUSIVE PRIME REAL ESTATE PORTAL
            </span>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white">
              FIND YOUR EXTRAORDINARY RESIDENCE
            </h2>
            <p className="text-gray-300 text-sm md:text-base max-w-2xl mx-auto font-light">
              Curated portfolio of ultra-luxury estates, penthouses, and private waterfront sanctuaries.
            </p>
          </div>

          {/* Interactive Multi-Parameter Search Panel */}
          <div className="p-4 md:p-6 rounded-3xl bg-black/60 backdrop-blur-xl border border-white/15 shadow-2xl text-left space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              {/* Location Select */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-gray-400">Location</label>
                <select
                  value={selectedLocation}
                  onChange={(e) => setSelectedLocation(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white text-xs font-mono rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-400"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc} className="bg-[#0b0f19]">
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Property Type */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-gray-400">Property Type</label>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white text-xs font-mono rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-400"
                >
                  {PROPERTY_TYPES.map((t) => (
                    <option key={t} value={t} className="bg-[#0b0f19]">
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Bedrooms filter */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-gray-400">Min Bedrooms</label>
                <select
                  value={minBeds}
                  onChange={(e) => setMinBeds(Number(e.target.value))}
                  className="w-full bg-white/5 border border-white/10 text-white text-xs font-mono rounded-xl px-3 py-2.5 focus:outline-none focus:border-amber-400"
                >
                  <option value={0} className="bg-[#0b0f19]">Any Bedrooms</option>
                  <option value={3} className="bg-[#0b0f19]">3+ Beds</option>
                  <option value={4} className="bg-[#0b0f19]">4+ Beds</option>
                  <option value={5} className="bg-[#0b0f19]">5+ Beds</option>
                </select>
              </div>

              {/* Search text */}
              <div className="space-y-1">
                <label className="text-[10px] font-mono uppercase text-gray-400">Keyword Search</label>
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Ocean, pool, penthouse..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 text-white text-xs font-mono rounded-xl px-3 py-2.5 pl-9 focus:outline-none focus:border-amber-400"
                  />
                  <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-3" />
                </div>
              </div>
            </div>

            {/* Price Slider */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-3 border-t border-white/10">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="text-xs font-mono text-gray-400">Max Budget:</span>
                <input
                  type="range"
                  min="5000000"
                  max="20000000"
                  step="1000000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="accent-amber-400 cursor-pointer flex-1 sm:w-48"
                />
                <span className="text-amber-400 font-mono font-bold text-xs">
                  ${(maxPrice / 1000000).toFixed(1)}M
                </span>
              </div>

              <div className="text-xs font-mono text-gray-400">
                Found <span className="text-white font-bold">{filteredProperties.length}</span> luxury listings
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Listing Grid */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-12 space-y-8">
        {filteredProperties.length === 0 ? (
          <div className="py-16 text-center space-y-4 bg-white/5 rounded-3xl border border-white/10">
            <Home className="w-12 h-12 text-gray-500 mx-auto" />
            <h3 className="text-lg font-bold text-gray-300">No luxury properties found matching your search parameters</h3>
            <button
              onClick={() => {
                setSelectedType('All');
                setSelectedLocation('All Locations');
                setMaxPrice(20000000);
                setMinBeds(0);
                setSearchQuery('');
              }}
              className="px-4 py-2 rounded-full bg-amber-400 text-black font-bold text-xs"
            >
              Reset Search Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProperties.map((prop) => (
              <PropertyCard
                key={prop.id}
                property={prop}
                isFavorite={favorites.includes(prop.id)}
                onFavoriteToggle={() => toggleFavorite(prop.id)}
                onSelect={() => {
                  setSelectedProperty(prop);
                  setActiveTab('gallery');
                  setSelectedImageIndex(0);
                  setBookingConfirmed(false);
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* Property Detail Lightbox Modal */}
      {selectedProperty && (
        <div className="fixed inset-0 z-[99999] bg-black/85 backdrop-blur-xl flex items-center justify-center p-4">
          <div className="bg-[#0f1422] border border-white/15 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl relative flex flex-col">
            {/* Modal Header */}
            <div className="p-4 md:p-6 border-b border-white/10 flex items-center justify-between bg-black/40 shrink-0">
              <div>
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[10px] font-mono font-bold uppercase">
                  {selectedProperty.badge} • {selectedProperty.type}
                </span>
                <h3 className="text-lg md:text-2xl font-bold mt-1">{selectedProperty.title}</h3>
                <p className="text-xs text-gray-400 font-mono flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-400" />
                  {selectedProperty.location}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xl md:text-2xl font-black font-mono text-amber-400">
                  ${(selectedProperty.price / 1000000).toFixed(2)}M
                </span>
                <button
                  onClick={() => setSelectedProperty(null)}
                  className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Subnav Tabs */}
            <div className="flex items-center gap-2 px-6 py-2 bg-black/20 border-b border-white/5 font-mono text-xs overflow-x-auto shrink-0">
              <button
                onClick={() => setActiveTab('gallery')}
                className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'gallery'
                    ? 'bg-amber-400 text-black font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Camera className="w-3.5 h-3.5" />
                <span>Photo Gallery</span>
              </button>
              <button
                onClick={() => setActiveTab('floorplan')}
                className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'floorplan'
                    ? 'bg-amber-400 text-black font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Floor Plan Specs</span>
              </button>
              <button
                onClick={() => setActiveTab('calculator')}
                className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'calculator'
                    ? 'bg-amber-400 text-black font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Calculator className="w-3.5 h-3.5" />
                <span>Mortgage Estimator</span>
              </button>
              <button
                onClick={() => setActiveTab('tour')}
                className={`px-4 py-1.5 rounded-full flex items-center gap-1.5 transition-all cursor-pointer ${
                  activeTab === 'tour'
                    ? 'bg-amber-400 text-black font-bold'
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book VIP Tour</span>
              </button>
            </div>

            {/* Modal Main Tab Content Body */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* TAB 1: GALLERY */}
              {activeTab === 'gallery' && (
                <div className="space-y-4">
                  <div className="relative h-72 md:h-96 rounded-2xl overflow-hidden bg-black border border-white/10">
                    <img
                      src={selectedProperty.gallery[selectedImageIndex] || selectedProperty.img}
                      alt={selectedProperty.title}
                      onError={handleImageError}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex gap-3">
                    {selectedProperty.gallery.map((imgUrl, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSelectedImageIndex(idx)}
                        className={`h-16 w-24 rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                          selectedImageIndex === idx ? 'border-amber-400 scale-105' : 'border-transparent opacity-60'
                        }`}
                      >
                        <img src={imgUrl} alt="Thumbnail" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>

                  <p className="text-sm text-gray-300 leading-relaxed font-light">{selectedProperty.desc}</p>
                </div>
              )}

              {/* TAB 2: FLOOR PLAN */}
              {activeTab === 'floorplan' && (
                <div className="space-y-6 font-mono">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
                    <div>
                      <span className="text-gray-400 text-xs uppercase">Bedrooms</span>
                      <p className="text-xl font-bold text-amber-400">{selectedProperty.beds} Beds</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase">Bathrooms</span>
                      <p className="text-xl font-bold text-amber-400">{selectedProperty.baths} Baths</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase">Living Area</span>
                      <p className="text-xl font-bold text-amber-400">{selectedProperty.sqft.toLocaleString()} SqFt</p>
                    </div>
                    <div>
                      <span className="text-gray-400 text-xs uppercase">Garage</span>
                      <p className="text-xl font-bold text-amber-400">{selectedProperty.garage} Vehicles</p>
                    </div>
                  </div>

                  <div className="p-6 rounded-2xl bg-black/40 border border-white/10 text-center space-y-4">
                    <h4 className="font-bold text-sm text-gray-300 uppercase">Architectural Floorplan Schematic</h4>
                    <div className="h-64 rounded-xl bg-indigo-950/40 border border-indigo-500/20 flex flex-col items-center justify-center p-6 space-y-2 text-indigo-300">
                      <Layers className="w-10 h-10 text-amber-400" />
                      <p className="text-xs font-bold">Level 1 & Level 2 Master Blueprint Blueprint Layout Available</p>
                      <span className="text-[10px] text-gray-400">PDF CAD Vector Files attached for verified clients</span>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: MORTGAGE CALCULATOR */}
              {activeTab === 'calculator' && (
                <div className="space-y-6 font-mono text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4 p-5 rounded-2xl bg-white/5 border border-white/10">
                      <h4 className="font-bold text-sm text-amber-400 uppercase">Loan Parameters</h4>

                      <div className="space-y-1">
                        <label className="text-gray-400">Down Payment ({downPaymentPercent}%):</label>
                        <input
                          type="range"
                          min="10"
                          max="50"
                          step="5"
                          value={downPaymentPercent}
                          onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                        <span className="text-white font-bold">${downPaymentAmount.toLocaleString()}</span>
                      </div>

                      <div className="space-y-1">
                        <label className="text-gray-400">Interest Rate ({interestRate}%):</label>
                        <input
                          type="range"
                          min="3.5"
                          max="10.0"
                          step="0.1"
                          value={interestRate}
                          onChange={(e) => setInterestRate(Number(e.target.value))}
                          className="w-full accent-amber-400 cursor-pointer"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="text-gray-400">Loan Term:</label>
                        <div className="flex gap-2">
                          {[15, 20, 30].map((term) => (
                            <button
                              key={term}
                              onClick={() => setLoanTermYears(term)}
                              className={`flex-1 py-1.5 rounded-lg border transition-all cursor-pointer ${
                                loanTermYears === term
                                  ? 'bg-amber-400 text-black font-bold border-amber-400'
                                  : 'bg-white/5 border-white/10 text-gray-400'
                              }`}
                            >
                              {term} Yrs
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="p-6 rounded-2xl bg-gradient-to-br from-amber-500/10 via-black to-amber-950/20 border border-amber-500/30 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <span className="text-gray-400 text-[10px] uppercase">Estimated Monthly Payment</span>
                        <h3 className="text-3xl md:text-4xl font-black text-amber-400">${monthlyPayment.toLocaleString()}<span className="text-xs text-gray-400 font-normal">/mo</span></h3>
                      </div>

                      <div className="space-y-1 text-gray-300 border-t border-white/10 pt-4">
                        <div className="flex justify-between">
                          <span>Principal & Interest:</span>
                          <span className="text-white">${Math.round(monthlyPayment * 0.85).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Property Taxes (Est.):</span>
                          <span className="text-white">${Math.round(monthlyPayment * 0.1).toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Home Insurance:</span>
                          <span className="text-white">${Math.round(monthlyPayment * 0.05).toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 4: TOUR BOOKING FORM */}
              {activeTab === 'tour' && (
                <div className="space-y-6 font-mono text-xs">
                  {bookingConfirmed ? (
                    <div className="py-12 text-center space-y-4 bg-white/5 rounded-2xl border border-amber-500/30 p-6">
                      <div className="w-14 h-14 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto border border-amber-400">
                        <Check className="w-8 h-8" />
                      </div>
                      <h4 className="text-xl font-bold uppercase text-white">VIP Tour Confirmed!</h4>
                      <p className="text-gray-300 max-w-md mx-auto">
                        Your {tourType} walkthrough for <span className="text-amber-400 font-bold">{selectedProperty.title}</span> is scheduled for {tourDate} at {tourTime}. Our listing partner will contact you shortly.
                      </p>
                    </div>
                  ) : (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        setBookingConfirmed(true);
                      }}
                      className="space-y-4 max-w-lg mx-auto"
                    >
                      <h4 className="font-bold text-sm text-center text-amber-400 uppercase">Schedule Private Walkthrough</h4>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <label className="text-gray-400">Tour Format</label>
                          <select
                            value={tourType}
                            onChange={(e) => setTourType(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                          >
                            <option value="In-Person" className="bg-[#0b0f19]">In-Person VIP Tour</option>
                            <option value="Virtual 3D" className="bg-[#0b0f19]">Live Virtual 3D Video Tour</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-gray-400">Date</label>
                          <input
                            type="date"
                            value={tourDate}
                            onChange={(e) => setTourDate(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-xs text-white"
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label className="text-gray-400">Preferred Time Slot</label>
                        <div className="grid grid-cols-3 gap-2">
                          {['10:00 AM', '11:00 AM', '02:00 PM', '04:00 PM'].map((t) => (
                            <button
                              type="button"
                              key={t}
                              onClick={() => setTourTime(t)}
                              className={`py-2 rounded-xl border transition-all ${
                                tourTime === t
                                  ? 'bg-amber-400 text-black font-bold border-amber-400'
                                  : 'bg-white/5 border-white/10 text-gray-300'
                              }`}
                            >
                              {t}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-3 pt-2">
                        <input
                          type="text"
                          required
                          placeholder="Your Full Name"
                          defaultValue="Victoria Vance"
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                        />
                        <input
                          type="email"
                          required
                          placeholder="Email Address"
                          defaultValue="victoria@estate-luxury.com"
                          className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3.5 rounded-2xl bg-amber-400 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-amber-300 transition-all cursor-pointer"
                      >
                        <Calendar className="w-4 h-4" />
                        <span>CONFIRM VIP TOUR RESERVATION</span>
                      </button>
                    </form>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function PropertyCard({ property, isFavorite, onFavoriteToggle, onSelect }) {
  return (
    <div className="group rounded-3xl bg-white/5 border border-white/10 overflow-hidden hover:border-amber-500/40 transition-all duration-300 flex flex-col justify-between shadow-lg">
      <div className="relative h-64 overflow-hidden bg-black">
        <img
          src={property.img}
          alt={property.title}
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        {/* Badge */}
        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-amber-400 text-[10px] font-mono font-bold uppercase">
          {property.badge}
        </span>

        {/* Favorite Button */}
        <button
          onClick={onFavoriteToggle}
          className="absolute top-3 right-3 p-2.5 rounded-full bg-black/60 hover:bg-black text-white backdrop-blur-md transition-colors"
        >
          <Heart className={`w-4 h-4 ${isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
        </button>

        {/* Price Tag Overlay */}
        <div className="absolute bottom-3 left-3 right-3 flex justify-between items-end">
          <div>
            <p className="text-2xl font-black font-mono text-amber-400">${(property.price / 1000000).toFixed(2)}M</p>
            <p className="text-xs text-gray-300 font-mono flex items-center gap-1">
              <MapPin className="w-3 h-3 text-amber-400" />
              {property.location}
            </p>
          </div>
        </div>
      </div>

      {/* Card Content */}
      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between font-mono">
        <h3 className="text-base font-bold leading-tight group-hover:text-amber-400 transition-colors line-clamp-1">
          {property.title}
        </h3>

        {/* Key Specs Grid */}
        <div className="grid grid-cols-4 gap-2 pt-3 border-t border-white/10 text-center text-xs text-gray-300">
          <div className="flex flex-col items-center">
            <Bed className="w-4 h-4 text-amber-400 mb-1" />
            <span>{property.beds} Beds</span>
          </div>
          <div className="flex flex-col items-center">
            <Bath className="w-4 h-4 text-amber-400 mb-1" />
            <span>{property.baths} Baths</span>
          </div>
          <div className="flex flex-col items-center">
            <Maximize2 className="w-4 h-4 text-amber-400 mb-1" />
            <span>{property.sqft} sqft</span>
          </div>
          <div className="flex flex-col items-center">
            <Car className="w-4 h-4 text-amber-400 mb-1" />
            <span>{property.garage} Garage</span>
          </div>
        </div>

        <button
          onClick={onSelect}
          className="w-full py-2.5 rounded-xl bg-white/5 hover:bg-amber-400 hover:text-black border border-white/10 text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
        >
          <span>VIEW PROPERTY DETAILS</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
