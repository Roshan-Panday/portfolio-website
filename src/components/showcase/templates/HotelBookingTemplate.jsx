import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Users,
  MapPin,
  Star,
  Wifi,
  Coffee,
  Tv,
  Sparkles,
  ShieldCheck,
  ChevronRight,
  X,
  CheckCircle2,
  Phone,
  Mail,
  Info,
  Car,
  Compass,
  DollarSign
} from 'lucide-react';

const DEFAULT_FALLBACK =
  'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80&auto=format&fit=crop';

const ROOMS_DATA = [
  {
    id: 'ocean-infinity',
    title: 'Royal Oceanfront Infinity Villa',
    category: 'Ocean Villa',
    price: 1250,
    size: '3,200 sq.ft',
    maxGuests: 6,
    beds: '2 King Beds',
    rating: 4.98,
    reviewsCount: 124,
    image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=1200&q=80&auto=format&fit=crop',
    amenities: ['Private Infinity Pool', 'Helipad Transfer', '24/7 Butler', 'Ocean Sunset View'],
    description:
      'Perched directly on the azure cliffside with panoramic Pacific ocean views, an infinity plunge pool, and personalized dedicated butler service.'
  },
  {
    id: 'alpine-chalet',
    title: 'Alpine Sanctuary Spa Chalet',
    category: 'Alpine Suite',
    price: 890,
    size: '2,400 sq.ft',
    maxGuests: 4,
    beds: '1 King, 2 Queen',
    rating: 4.95,
    reviewsCount: 98,
    image: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200&q=80&auto=format&fit=crop',
    amenities: ['Private Sauna & Steam Room', 'Fireplace lounge', 'Ski-in Ski-out', 'Mountain Views'],
    description:
      'Immerse in pure alpine tranquility featuring stone fireplaces, private cedar wood sauna, and floor-to-ceiling forest vistas.'
  },
  {
    id: 'skyview-penthouse',
    title: 'Skyview Penthouse Haven',
    category: 'Penthouse',
    price: 1850,
    size: '4,100 sq.ft',
    maxGuests: 8,
    beds: '3 King Suites',
    rating: 5.0,
    reviewsCount: 67,
    image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80&auto=format&fit=crop',
    amenities: ['Private Rooftop Deck', 'Outdoor Jacuzzi', 'Wine Cellar', 'Elevator Access'],
    description:
      'The crown jewel of AURA Grand Resort. Multi-level luxury penthouse with private rooftop dining, heated jacuzzi, and master spa bath.'
  },
  {
    id: 'serenity-wellness',
    title: 'Serenity Wellness Spa Suite',
    category: 'Wellness Suite',
    price: 650,
    size: '1,800 sq.ft',
    maxGuests: 2,
    beds: '1 Super King Bed',
    rating: 4.92,
    reviewsCount: 145,
    image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80&auto=format&fit=crop',
    amenities: ['Hydrotherapy Tub', 'Daily Massage Credit', 'Organic Aromatherapy', 'Yoga Balcony'],
    description:
      'Designed exclusively for holistic rejuvenation. Includes daily in-suite massage sessions, organic herbal elixirs, and sound baths.'
  },
  {
    id: 'sunset-bungalow',
    title: 'Sunset Cliffside Bungalow',
    category: 'Ocean Villa',
    price: 780,
    size: '2,100 sq.ft',
    maxGuests: 3,
    beds: '1 King Bed + Daybed',
    rating: 4.89,
    reviewsCount: 88,
    image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=1200&q=80&auto=format&fit=crop',
    amenities: ['Direct Lagoon Access', 'Outdoor Rain Shower', 'Sunset Deck', 'Espresso Bar'],
    description:
      'Walk out onto private coral sands from your deck. Features glass floor viewports, open-air rainforest showers, and private hammocks.'
  },
  {
    id: 'glass-mountain-house',
    title: 'Mountain Glass House',
    category: 'Alpine Suite',
    price: 950,
    size: '2,800 sq.ft',
    maxGuests: 4,
    beds: '2 King Suites',
    rating: 4.96,
    reviewsCount: 112,
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=1200&q=80&auto=format&fit=crop',
    amenities: ['360 Skylight Dome', 'Private Heated Pool', 'Firepit Terrace', 'Stargazing Telescope'],
    description:
      'Ultra-modern architectural villa crafted entirely with smart glass walls and automated stargazing skylights over the bed.'
  }
];

const ADD_ONS_DATA = [
  { id: 'heli', name: 'Helicopter Airport Transfer', price: 350, desc: 'VIP Arrival & departure direct flight' },
  { id: 'spa', name: "Couples Candlelight Spa Treatment", price: 220, desc: '90-min deep tissue & herbal bath' },
  { id: 'chef', name: 'Private Chef 4-Course Tasting Dinner', price: 180, desc: 'Prepared in-villa with wine pairing' }
];

export default function HotelBookingTemplate({ onClose }) {
  // State
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [checkIn, setCheckIn] = useState('2026-09-10');
  const [checkOut, setCheckOut] = useState('2026-09-14');
  const [guestsCount, setGuestsCount] = useState(2);
  const [activeRoomModal, setActiveRoomModal] = useState(null);
  
  // Booking Form State
  const [bookingAddOns, setBookingAddOns] = useState(['spa']);
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [bookingRef, setBookingRef] = useState('');

  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_FALLBACK;
  };

  const filteredRooms = useMemo(() => {
    if (selectedCategory === 'All') return ROOMS_DATA;
    return ROOMS_DATA.filter((r) => r.category === selectedCategory);
  }, [selectedCategory]);

  const calculateNights = () => {
    const start = new Date(checkIn);
    const end = new Date(checkOut);
    const diff = (end - start) / (1000 * 60 * 60 * 24);
    return diff > 0 ? diff : 1;
  };

  const nights = calculateNights();

  const totalCalculatedPrice = useMemo(() => {
    if (!activeRoomModal) return 0;
    const baseRoomCost = activeRoomModal.price * nights;
    const addOnCost = bookingAddOns.reduce((acc, id) => {
      const item = ADD_ONS_DATA.find((a) => a.id === id);
      return acc + (item ? item.price : 0);
    }, 0);
    const tax = (baseRoomCost + addOnCost) * 0.12;
    const resortFee = 50 * nights;
    return Math.round(baseRoomCost + addOnCost + tax + resortFee);
  }, [activeRoomModal, nights, bookingAddOns]);

  const toggleAddOn = (id) => {
    if (bookingAddOns.includes(id)) {
      setBookingAddOns(bookingAddOns.filter((item) => item !== id));
    } else {
      setBookingAddOns([...bookingAddOns, id]);
    }
  };

  const handleBookSubmit = (e) => {
    e.preventDefault();
    if (!guestName || !guestEmail) return;
    const randomId = 'AUR-' + Math.floor(100000 + Math.random() * 900000);
    setBookingRef(randomId);
    setIsSubmitted(true);
  };

  const openBookingModal = (room) => {
    setActiveRoomModal(room);
    setIsSubmitted(false);
  };

  return (
    <div
      className="min-h-screen font-sans text-slate-100 relative selection:bg-amber-500 selection:text-black"
      style={{
        backgroundColor: 'var(--bg, #090d16)',
        color: 'var(--text, #f8fafc)'
      }}
    >
      {/* Header Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-md bg-slate-950/80 border-b border-amber-500/20 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
            <Sparkles className="w-6 h-6 text-slate-950" />
          </div>
          <div>
            <h1 className="text-lg font-serif font-bold tracking-wider text-white">AURA GRAND RESORT</h1>
            <p className="text-[10px] font-mono tracking-widest text-amber-400 uppercase">Sanctum & Luxury Spa</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <a href="#villas" className="hover:text-amber-400 transition-colors">Villas & Suites</a>
          <a href="#amenities" className="hover:text-amber-400 transition-colors">Spa & Wellness</a>
          <a href="#dining" className="hover:text-amber-400 transition-colors">Dining</a>
          <a href="#contact" className="hover:text-amber-400 transition-colors">Concierge</a>
        </div>

        <div className="flex items-center gap-3">
          <a
            href="#villas"
            className="px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all shadow-md shadow-amber-500/20"
          >
            Explore Villas
          </a>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white transition-colors"
              title="Close Template"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[540px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80&auto=format&fit=crop"
            alt="AURA Grand Resort Hero"
            onError={(e) => handleImageError(e, DEFAULT_FALLBACK)}
            className="w-full h-full object-cover brightness-[0.45]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#090d16] via-transparent to-[#090d16]/60" />
        </div>

        <div className="relative z-10 max-w-5xl mx-auto px-4 text-center space-y-6 py-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-amber-400/40 bg-amber-500/10 backdrop-blur-sm text-amber-300 text-xs font-mono tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" /> World-Class Alpine & Ocean Sanctuary
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-tight">
            Where Opulence Meets <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-500">
              Unspoiled Wilds
            </span>
          </h2>
          <p className="max-w-2xl mx-auto text-sm sm:text-base text-slate-300 font-light leading-relaxed">
            Discover private infinity pools, helicopter transfers, Michelin-starred cuisine, and dedicated 24/7 butler service tailored to your deepest desires.
          </p>

          {/* Floating Search Bar */}
          <div className="mt-8 bg-slate-900/90 border border-white/10 backdrop-blur-xl rounded-2xl p-4 shadow-2xl max-w-4xl mx-auto text-left">
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-amber-400 uppercase mb-1">Check-in</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-amber-400 uppercase mb-1">Check-out</label>
                <div className="relative">
                  <Calendar className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-amber-400 uppercase mb-1">Guests</label>
                <div className="flex items-center bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 justify-between">
                  <div className="flex items-center gap-2 text-xs text-slate-200">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>{guestsCount} {guestsCount === 1 ? 'Guest' : 'Guests'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setGuestsCount(Math.max(1, guestsCount - 1))}
                      className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center justify-center"
                    >
                      -
                    </button>
                    <button
                      onClick={() => setGuestsCount(Math.min(10, guestsCount + 1))}
                      className="w-6 h-6 rounded bg-white/10 hover:bg-white/20 text-xs font-bold text-white flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex items-end">
                <button
                  onClick={() => {
                    const el = document.getElementById('villas');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="w-full h-[38px] bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2"
                >
                  Find Available Villas
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Villa Showcase Grid */}
      <section id="villas" className="max-w-7xl mx-auto px-4 lg:px-8 py-16 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-white/10 pb-6">
          <div>
            <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">ACCOMMODATIONS</span>
            <h3 className="text-2xl sm:text-4xl font-serif font-bold text-white mt-1">Villas & Private Suites</h3>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">Select from our curated sanctuary residences</p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-2">
            {['All', 'Ocean Villa', 'Alpine Suite', 'Penthouse', 'Wellness Suite'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-medium transition-all ${
                  selectedCategory === cat
                    ? 'bg-amber-500 text-slate-950 font-bold shadow-md shadow-amber-500/20'
                    : 'bg-slate-900 border border-white/10 text-slate-300 hover:border-amber-500/40 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Room Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredRooms.map((room) => (
            <div
              key={room.id}
              className="group bg-slate-900/60 border border-white/10 rounded-2xl overflow-hidden hover:border-amber-500/50 transition-all duration-300 flex flex-col justify-between shadow-xl"
            >
              <div>
                <div className="relative h-64 overflow-hidden">
                  <img
                    src={room.image}
                    alt={room.title}
                    onError={(e) => handleImageError(e, DEFAULT_FALLBACK)}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-mono font-bold text-amber-400 border border-amber-400/30">
                    {room.category}
                  </div>
                  <div className="absolute bottom-3 right-3 bg-slate-950/90 backdrop-blur-md px-3 py-1.5 rounded-xl text-xs font-semibold text-white flex items-center gap-1 border border-white/10">
                    <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                    <span>{room.rating}</span>
                    <span className="text-[10px] text-slate-400">({room.reviewsCount})</span>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h4 className="text-lg font-serif font-bold text-white group-hover:text-amber-300 transition-colors">
                      {room.title}
                    </h4>
                    <p className="text-xs text-slate-400 line-clamp-2 mt-1 font-light leading-relaxed">
                      {room.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-slate-300 border-y border-white/5 py-2.5">
                    <span>{room.size}</span>
                    <span>•</span>
                    <span>Max {room.maxGuests} Guests</span>
                    <span>•</span>
                    <span>{room.beds}</span>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {room.amenities.map((am, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md bg-white/5 border border-white/5 text-[10px] text-slate-300"
                      >
                        {am}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0 flex items-center justify-between border-t border-white/5 mt-4">
                <div>
                  <span className="text-[10px] font-mono text-slate-400 block uppercase">Nightly Rate</span>
                  <div className="flex items-baseline gap-1">
                    <span className="text-2xl font-bold font-serif text-white">${room.price}</span>
                    <span className="text-xs text-slate-400">/ night</span>
                  </div>
                </div>

                <button
                  onClick={() => openBookingModal(room)}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-md shadow-amber-500/20 flex items-center gap-1.5"
                >
                  Book Villa <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Resort Experience Highlights */}
      <section id="amenities" className="bg-slate-950 border-y border-white/10 py-16 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">THE SANCTUARY EXPERIENCE</span>
            <h3 className="text-3xl font-serif font-bold text-white">Unrivaled Hospitality Services</h3>
            <p className="text-xs sm:text-sm text-slate-400">Crafted to offer complete rejuvenation, privacy, and indulgence.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 rounded-2xl bg-slate-900/40 border border-white/10 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                <Car className="w-6 h-6" />
              </div>
              <h4 className="text-base font-serif font-bold text-white">Helicopter & Yacht Transport</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Direct private helipad access and private catamaran excursions around the coastal islands.</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/40 border border-white/10 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-base font-serif font-bold text-white">Holistic Spa & Thermal Baths</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Hot stone massages, hydrotherapy pools, and private eucalyptus steam rooms overlooking the valley.</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/40 border border-white/10 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                <Coffee className="w-6 h-6" />
              </div>
              <h4 className="text-base font-serif font-bold text-white">Michelin-Starred Dining</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Executive organic dining, wine tasting vaults, and personalized in-villa chef experiences.</p>
            </div>

            <div className="p-6 rounded-2xl bg-slate-900/40 border border-white/10 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-base font-serif font-bold text-white">24/7 Dedicated Butler</h4>
              <p className="text-xs text-slate-400 leading-relaxed">Personal concierge to curate your itinerary, arrange private dining, and satisfy custom requests.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Booking Modal Drawer */}
      {activeRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-slate-900 border border-amber-500/30 rounded-3xl overflow-hidden shadow-2xl my-8">
            <button
              onClick={() => setActiveRoomModal(null)}
              className="absolute top-4 right-4 z-10 w-9 h-9 rounded-full bg-slate-950/80 border border-white/20 text-slate-300 hover:text-white flex items-center justify-center"
            >
              <X className="w-5 h-5" />
            </button>

            {!isSubmitted ? (
              <div className="p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row gap-6 border-b border-white/10 pb-6">
                  <div className="sm:w-1/2 h-48 sm:h-auto rounded-2xl overflow-hidden relative">
                    <img
                      src={activeRoomModal.image}
                      alt={activeRoomModal.title}
                      onError={(e) => handleImageError(e, DEFAULT_FALLBACK)}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 bg-slate-950/80 px-2.5 py-1 rounded-full text-[10px] font-mono text-amber-400">
                      {activeRoomModal.category}
                    </div>
                  </div>

                  <div className="sm:w-1/2 space-y-3">
                    <h3 className="text-xl font-serif font-bold text-white">{activeRoomModal.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{activeRoomModal.description}</p>
                    <div className="flex items-center gap-2 text-xs font-mono text-amber-400">
                      <span>${activeRoomModal.price} / night</span>
                      <span>•</span>
                      <span>{nights} Nights Reserved</span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-950 border border-white/10 text-xs space-y-1">
                      <div className="flex justify-between text-slate-400">
                        <span>Check-in:</span>
                        <span className="text-white font-mono">{checkIn}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Check-out:</span>
                        <span className="text-white font-mono">{checkOut}</span>
                      </div>
                      <div className="flex justify-between text-slate-400">
                        <span>Guests:</span>
                        <span className="text-white font-mono">{guestsCount} Adults</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Add-ons Selection */}
                <div className="space-y-3">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-amber-400">Enhance Your Residence Stay</h4>
                  <div className="grid grid-cols-1 gap-2.5">
                    {ADD_ONS_DATA.map((addon) => {
                      const selected = bookingAddOns.includes(addon.id);
                      return (
                        <div
                          key={addon.id}
                          onClick={() => toggleAddOn(addon.id)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer flex items-center justify-between ${
                            selected
                              ? 'bg-amber-500/10 border-amber-400 text-white'
                              : 'bg-slate-950/50 border-white/10 text-slate-300 hover:border-white/30'
                          }`}
                        >
                          <div className="flex items-center gap-3">
                            <div
                              className={`w-4 h-4 rounded border flex items-center justify-center text-[10px] font-bold ${
                                selected ? 'bg-amber-400 border-amber-400 text-slate-950' : 'border-slate-500'
                              }`}
                            >
                              {selected && '✓'}
                            </div>
                            <div>
                              <div className="text-xs font-semibold">{addon.name}</div>
                              <div className="text-[10px] text-slate-400">{addon.desc}</div>
                            </div>
                          </div>
                          <span className="text-xs font-mono font-bold text-amber-400">+${addon.price}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Reservation Form */}
                <form onSubmit={handleBookSubmit} className="space-y-4 border-t border-white/10 pt-4">
                  <h4 className="text-xs font-mono uppercase tracking-wider text-amber-400">Guest Information</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={guestName}
                        onChange={(e) => setGuestName(e.target.value)}
                        placeholder="Lord Alexander Sterling"
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={guestEmail}
                        onChange={(e) => setGuestEmail(e.target.value)}
                        placeholder="alexander@domain.com"
                        className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Special Requests</label>
                    <textarea
                      rows={2}
                      value={specialRequests}
                      onChange={(e) => setSpecialRequests(e.target.value)}
                      placeholder="e.g., Champagne on arrival, late check-in at 9:00 PM..."
                      className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  {/* Pricing Breakdown & Submit */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-amber-500/20 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400 uppercase block">Estimated Total Price (incl. tax & fees)</span>
                      <span className="text-2xl font-serif font-bold text-amber-400">${totalCalculatedPrice}</span>
                    </div>

                    <button
                      type="submit"
                      className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20"
                    >
                      Confirm Villa Reservation
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              /* Success Confirmation Card */
              <div className="p-8 sm:p-12 text-center space-y-6">
                <div className="w-16 h-16 rounded-full bg-amber-500/20 border border-amber-400 text-amber-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <div className="space-y-2">
                  <span className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-400/30 text-amber-400 text-xs font-mono font-bold uppercase">
                    Reservation Confirmed
                  </span>
                  <h3 className="text-2xl font-serif font-bold text-white">We Await Your Arrival</h3>
                  <p className="text-xs text-slate-300 max-w-md mx-auto">
                    A confirmation itinerary has been dispatched to <span className="text-amber-300 font-mono">{guestEmail}</span>. Our Lead Butler will reach out 48 hours prior to arrange your private transfers.
                  </p>
                </div>

                <div className="max-w-md mx-auto p-4 rounded-2xl bg-slate-950 border border-white/10 text-left space-y-2 text-xs font-mono">
                  <div className="flex justify-between text-slate-400">
                    <span>Booking Ref:</span>
                    <span className="text-amber-400 font-bold">{bookingRef}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Villa:</span>
                    <span className="text-white">{activeRoomModal.title}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Dates:</span>
                    <span className="text-white">{checkIn} to {checkOut}</span>
                  </div>
                  <div className="flex justify-between text-slate-400">
                    <span>Total Amount Paid:</span>
                    <span className="text-amber-400 font-bold">${totalCalculatedPrice}</span>
                  </div>
                </div>

                <button
                  onClick={() => setActiveRoomModal(null)}
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs transition-colors"
                >
                  Close & Return to Showcase
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-white/10 bg-slate-950 py-10 px-4 text-center text-xs text-slate-500 space-y-2">
        <p className="font-serif text-slate-400">AURA Grand Resort & Spa — Alpine & Ocean Sanctum</p>
        <p className="font-mono text-[10px]">© 2026 AURA Luxury Hospitality Group. All rights reserved.</p>
      </footer>
    </div>
  );
}
