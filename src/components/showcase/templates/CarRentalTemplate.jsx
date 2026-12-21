import React, { useState } from 'react';
import {
  Car,
  Calendar,
  MapPin,
  Clock,
  Zap,
  ShieldCheck,
  Check,
  SlidersHorizontal,
  X,
  Plus,
  Minus,
  Sparkles,
  ArrowRight,
  Gauge,
  Fuel,
  Users,
  Settings,
  Star,
  CheckCircle2,
  DollarSign
} from 'lucide-react';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200&q=80&auto=format&fit=crop';

const handleImageError = (e) => {
  e.target.onerror = null;
  e.target.src = FALLBACK_IMAGE;
};

const VEHICLES = [
  {
    id: 'car-1',
    name: 'Porsche Taycan Turbo S',
    category: 'Electric Vehicles',
    dailyRate: 480,
    hp: 750,
    acceleration: '2.6s (0-60mph)',
    topSpeed: '161 mph',
    seats: 4,
    transmission: 'Direct Drive',
    badge: 'EV Supercar',
    img: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200&q=80&auto=format&fit=crop',
    specs: {
      range: '278 miles',
      battery: '93.4 kWh',
      drive: 'All-Wheel Drive (AWD)',
      luggage: '2 Bags'
    },
    desc: 'Pure electric performance architecture with launch control, 800V fast charging, and leather interior.'
  },
  {
    id: 'car-2',
    name: 'Range Rover SV Autobiography',
    category: 'Luxury SUVs',
    dailyRate: 550,
    hp: 606,
    acceleration: '4.3s (0-60mph)',
    topSpeed: '162 mph',
    seats: 7,
    transmission: '8-Speed Automatic',
    badge: 'Ultra Luxury',
    img: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1200&q=80&auto=format&fit=crop',
    specs: {
      engine: '4.4L Twin-Turbo V8',
      drive: 'AWD Terrain Response 2',
      luggage: '5 Bags',
      interior: 'Hot-stone massage seats'
    },
    desc: 'The pinnacle of luxury SUV engineering featuring executive class rear seats, acoustic glass, and air suspension.'
  },
  {
    id: 'car-3',
    name: 'Mercedes-AMG GT Black Series',
    category: 'Exotic Supercars',
    dailyRate: 950,
    hp: 720,
    acceleration: '3.1s (0-60mph)',
    topSpeed: '202 mph',
    seats: 2,
    transmission: '7-Speed Dual-Clutch',
    badge: 'Track Beast',
    img: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1200&q=80&auto=format&fit=crop',
    specs: {
      engine: '4.0L Flat-Plane V8',
      drive: 'Rear-Wheel Drive (RWD)',
      luggage: '1 Bag',
      aerodynamics: 'Carbon fiber active wing'
    },
    desc: 'Nürburgring record-holder supercar built with motorsport aerodynamics, titanium exhaust, and carbon ceramic brakes.'
  },
  {
    id: 'car-4',
    name: 'Audi RS e-tron GT',
    category: 'Electric Vehicles',
    dailyRate: 420,
    hp: 637,
    acceleration: '3.1s (0-60mph)',
    topSpeed: '155 mph',
    seats: 5,
    transmission: 'Direct Drive',
    badge: 'Electric Gran Turismo',
    img: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200&q=80&auto=format&fit=crop',
    specs: {
      range: '249 miles',
      drive: 'quattro Electric AWD',
      luggage: '3 Bags',
      audio: 'Bang & Olufsen 3D Sound'
    },
    desc: 'High-performance electric gran turismo combining aggressive styling, carbon roof panel, and matrix LED headlights.'
  },
  {
    id: 'car-5',
    name: 'BMW M760i xDrive Executive',
    category: 'Executive Sedans',
    dailyRate: 380,
    hp: 601,
    acceleration: '3.6s (0-60mph)',
    topSpeed: '155 mph',
    seats: 5,
    transmission: '8-Speed Automatic',
    badge: 'VIP Lounge',
    img: 'https://images.unsplash.com/photo-1555215695-3004980ad54e?w=1200&q=80&auto=format&fit=crop',
    specs: {
      engine: '6.6L Twin-Power V12',
      drive: 'xDrive Intelligent AWD',
      luggage: '4 Bags',
      screen: '31.3" 8K Theater Screen'
    },
    desc: 'Flagship luxury sedan with rear theater display screen, crystal headlights, and whisper-quiet cabin insulation.'
  },
  {
    id: 'car-6',
    name: 'Lamborghini Urus Performante',
    category: 'Luxury SUVs',
    dailyRate: 850,
    hp: 657,
    acceleration: '3.3s (0-60mph)',
    topSpeed: '190 mph',
    seats: 5,
    transmission: '8-Speed Automatic',
    badge: 'Super SUV',
    img: 'https://images.unsplash.com/photo-1580273916550-e323be2ae537?w=1200&q=80&auto=format&fit=crop',
    specs: {
      engine: '4.0L Twin-Turbo V8',
      drive: 'AWD with Torque Vectoring',
      luggage: '4 Bags',
      exhaust: 'Akrapovič Titanium System'
    },
    desc: 'Super sports car soul meets SUV versatility with carbon fiber bonnet, Rally mode, and Akrapovič titanium exhaust.'
  }
];

const CATEGORIES = ['All', 'Exotic Supercars', 'Luxury SUVs', 'Executive Sedans', 'Electric Vehicles'];
const LOCATIONS = ['Airport VIP Terminal', 'Downtown Hub', 'Hotel Delivery Concierge', 'Private Helipad'];

export default function CarRentalTemplate({ onClose, isPreview = false }) {
  const [activeCategory, setActiveCategory] = useState('All');
  const [maxRate, setMaxRate] = useState(1000);
  const [transmissionFilter, setTransmissionFilter] = useState('All');

  // Dates & Pickup Location
  const [pickupLocation, setPickupLocation] = useState('Airport VIP Terminal');
  const [pickupDate, setPickupDate] = useState('2026-08-15');
  const [returnDate, setReturnDate] = useState('2026-08-18');

  // Reservation Drawer
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [specsModalVehicle, setSpecsModalVehicle] = useState(null);
  const [addCDW, setAddCDW] = useState(true); // Collision Damage Waiver ($45/day)
  const [addGPS, setAddGPS] = useState(false); // GPS ($15/day)
  const [addDriver, setAddDriver] = useState(false); // Extra driver ($25/day)
  const [bookingStep, setBookingStep] = useState('review'); // 'review' | 'driver' | 'confirmed'

  // Calculate rental days
  const start = new Date(pickupDate);
  const end = new Date(returnDate);
  const diffTime = Math.max(1000 * 60 * 60 * 24, end.getTime() - start.getTime());
  const rentalDays = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));

  const filteredVehicles = VEHICLES.filter((v) => {
    const matchesCat = activeCategory === 'All' || v.category === activeCategory;
    const matchesPrice = v.dailyRate <= maxRate;
    const matchesTrans =
      transmissionFilter === 'All' || v.transmission.includes(transmissionFilter);
    return matchesCat && matchesPrice && matchesTrans;
  });

  // Calculate reservation pricing
  const baseRateTotal = selectedVehicle ? selectedVehicle.dailyRate * rentalDays : 0;
  const cdwTotal = addCDW ? 45 * rentalDays : 0;
  const gpsTotal = addGPS ? 15 * rentalDays : 0;
  const driverTotal = addDriver ? 25 * rentalDays : 0;
  const grandTotal = baseRateTotal + cdwTotal + gpsTotal + driverTotal;

  return (
    <div
      className="min-h-screen font-sans transition-colors duration-300 relative text-white"
      style={{ backgroundColor: 'var(--bg, #080b12)', color: 'var(--text, #ffffff)' }}
    >
      {/* Top Bar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#080b12]/85 border-b border-white/10 px-4 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 flex items-center justify-center font-bold">
              <Car className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-widest uppercase font-mono bg-clip-text text-transparent bg-gradient-to-r from-white via-cyan-200 to-cyan-400">
                DRIVEX FLEET
              </h1>
              <p className="text-[10px] text-gray-400 font-mono">PREMIUM AUTO FLEET & EXOTIC SUPERCAR RENTALS</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-xs font-mono text-cyan-400">
              <Zap className="w-4 h-4 fill-cyan-400" />
              <span>Instant Confirmation Guarantee</span>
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

      {/* Hero & Date Selector Banner */}
      <section className="relative py-12 md:py-20 px-4 lg:px-8 border-b border-white/10 overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1617814076367-b759c7d7e738?w=1200&q=80&auto=format&fit=crop"
            alt="Hero Fleet"
            onError={handleImageError}
            className="w-full h-full object-cover filter brightness-30"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#080b12]/70 via-[#080b12]/80 to-[#080b12]" />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <span className="px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-xs font-bold uppercase tracking-widest">
              VIP AUTO CONCIERGE & RENTAL FLEET
            </span>
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight text-white">
              DRIVE THE UNORDINARY
            </h2>
            <p className="text-gray-300 text-sm md:text-base max-w-2xl mx-auto font-light">
              Experience exotic supercars, luxury SUVs, and high-performance electric vehicles delivered directly to your location.
            </p>
          </div>

          {/* Interactive Booking Bar */}
          <div className="p-4 md:p-6 rounded-3xl bg-black/60 backdrop-blur-xl border border-white/15 shadow-2xl space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              {/* Pickup Location */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-cyan-400" />
                  Pickup Location
                </label>
                <select
                  value={pickupLocation}
                  onChange={(e) => setPickupLocation(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-400"
                >
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc} className="bg-[#080b12]">
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              {/* Pickup Date */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-cyan-400" />
                  Pickup Date
                </label>
                <input
                  type="date"
                  value={pickupDate}
                  onChange={(e) => setPickupDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-400"
                />
              </div>

              {/* Return Date */}
              <div className="space-y-1">
                <label className="text-[10px] text-gray-400 uppercase flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-cyan-400" />
                  Return Date ({rentalDays} Days)
                </label>
                <input
                  type="date"
                  value={returnDate}
                  onChange={(e) => setReturnDate(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 text-white rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Fleet Section */}
      <main className="max-w-7xl mx-auto px-4 lg:px-8 py-12 space-y-8">
        {/* Category & Filter Bar */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
          <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0">
            <SlidersHorizontal className="w-4 h-4 text-cyan-400 shrink-0 mr-1" />
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-1.5 rounded-full text-xs font-mono uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                  activeCategory === cat
                    ? 'bg-cyan-400 text-black font-bold shadow-lg shadow-cyan-400/20'
                    : 'bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto justify-between md:justify-end text-xs font-mono">
            <div className="flex items-center gap-2">
              <span className="text-gray-400">Max Daily Rate:</span>
              <input
                type="range"
                min="300"
                max="1000"
                step="50"
                value={maxRate}
                onChange={(e) => setMaxRate(Number(e.target.value))}
                className="accent-cyan-400 cursor-pointer w-24 sm:w-32"
              />
              <span className="text-cyan-400 font-bold">${maxRate}/day</span>
            </div>
          </div>
        </div>

        {/* Fleet Vehicle Cards */}
        {filteredVehicles.length === 0 ? (
          <div className="py-16 text-center space-y-4 bg-white/5 rounded-3xl border border-white/10">
            <Car className="w-12 h-12 text-gray-500 mx-auto" />
            <h3 className="text-lg font-bold text-gray-300">No vehicles match your rate or category filters</h3>
            <button
              onClick={() => {
                setActiveCategory('All');
                setMaxRate(1000);
              }}
              className="px-4 py-2 rounded-full bg-cyan-400 text-black font-bold text-xs"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredVehicles.map((car) => (
              <VehicleCard
                key={car.id}
                vehicle={car}
                rentalDays={rentalDays}
                onSelectSpecs={() => setSpecsModalVehicle(car)}
                onReserve={() => {
                  setSelectedVehicle(car);
                  setBookingStep('review');
                }}
              />
            ))}
          </div>
        )}
      </main>

      {/* Vehicle Specs Detail Modal */}
      {specsModalVehicle && (
        <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0e1320] border border-white/15 rounded-3xl max-w-2xl w-full overflow-hidden shadow-2xl relative p-6 space-y-6">
            <button
              onClick={() => setSpecsModalVehicle(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/60 hover:bg-black text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 font-mono text-xs font-bold uppercase">
                {specsModalVehicle.badge}
              </span>
              <h3 className="text-xl font-bold">{specsModalVehicle.name}</h3>
            </div>

            <div className="h-60 rounded-2xl overflow-hidden bg-black border border-white/10">
              <img
                src={specsModalVehicle.img}
                alt={specsModalVehicle.name}
                onError={handleImageError}
                className="w-full h-full object-cover"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center font-mono text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <Gauge className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <span className="text-gray-400 text-[10px] block">Horsepower</span>
                <span className="font-bold text-white">{specsModalVehicle.hp} HP</span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <Clock className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <span className="text-gray-400 text-[10px] block">0-60 mph</span>
                <span className="font-bold text-white">{specsModalVehicle.acceleration}</span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <Users className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <span className="text-gray-400 text-[10px] block">Seats</span>
                <span className="font-bold text-white">{specsModalVehicle.seats} Seats</span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <Settings className="w-4 h-4 text-cyan-400 mx-auto mb-1" />
                <span className="text-gray-400 text-[10px] block">Transmission</span>
                <span className="font-bold text-white">{specsModalVehicle.transmission}</span>
              </div>
            </div>

            <p className="text-xs text-gray-300 leading-relaxed font-light">{specsModalVehicle.desc}</p>

            <button
              onClick={() => {
                setSelectedVehicle(specsModalVehicle);
                setSpecsModalVehicle(null);
                setBookingStep('review');
              }}
              className="w-full py-3.5 rounded-2xl bg-cyan-400 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-cyan-300 transition-all cursor-pointer"
            >
              <span>RESERVE {specsModalVehicle.name} (${specsModalVehicle.dailyRate}/day)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Reservation Drawer / Modal */}
      {selectedVehicle && (
        <div className="fixed inset-0 z-[99999] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-[#0c101b] border border-white/15 rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-6 font-mono text-xs">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div>
                <span className="text-[10px] text-cyan-400 uppercase">INSTANT RESERVATION DRAWER</span>
                <h3 className="text-base font-bold text-white">{selectedVehicle.name}</h3>
              </div>
              <button
                onClick={() => setSelectedVehicle(null)}
                className="p-1 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {bookingStep === 'review' && (
              <div className="space-y-4">
                {/* Summary Box */}
                <div className="p-4 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                  <div className="flex justify-between text-gray-300">
                    <span>Rental Period:</span>
                    <span className="text-white font-bold">{rentalDays} Days ({pickupDate} to {returnDate})</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Location:</span>
                    <span className="text-white font-bold">{pickupLocation}</span>
                  </div>
                  <div className="flex justify-between text-gray-300">
                    <span>Daily Rate:</span>
                    <span className="text-cyan-400 font-bold">${selectedVehicle.dailyRate}/day</span>
                  </div>
                </div>

                {/* Add-ons Checklist */}
                <div className="space-y-2">
                  <label className="text-gray-400 uppercase text-[10px] font-bold">Select VIP Add-Ons</label>

                  <div
                    onClick={() => setAddCDW(!addCDW)}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                      addCDW ? 'bg-cyan-500/10 border-cyan-400' : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-cyan-400" />
                      <div>
                        <p className="font-bold text-white">Zero-Deductible Collision Waiver</p>
                        <p className="text-[10px] text-gray-400">$45/day • Full peace of mind protection</p>
                      </div>
                    </div>
                    {addCDW && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </div>

                  <div
                    onClick={() => setAddGPS(!addGPS)}
                    className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                      addGPS ? 'bg-cyan-500/10 border-cyan-400' : 'bg-white/5 border-white/10'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4 text-cyan-400" />
                      <div>
                        <p className="font-bold text-white">Satellite High-Speed Wi-Fi & GPS</p>
                        <p className="text-[10px] text-gray-400">$15/day • Unlimited global telemetry</p>
                      </div>
                    </div>
                    {addGPS && <CheckCircle2 className="w-4 h-4 text-cyan-400" />}
                  </div>
                </div>

                {/* Total Price Breakdown */}
                <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-1.5 pt-3">
                  <div className="flex justify-between text-gray-400">
                    <span>Base Vehicle Rental ({rentalDays}d)</span>
                    <span>${baseRateTotal}</span>
                  </div>
                  {addCDW && (
                    <div className="flex justify-between text-gray-400">
                      <span>Collision Damage Waiver</span>
                      <span>+${cdwTotal}</span>
                    </div>
                  )}
                  {addGPS && (
                    <div className="flex justify-between text-gray-400">
                      <span>Wi-Fi & Satellite GPS</span>
                      <span>+${gpsTotal}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-white pt-2 border-t border-white/10">
                    <span>Estimated Total</span>
                    <span className="text-cyan-400 font-mono text-base">${grandTotal}</span>
                  </div>
                </div>

                <button
                  onClick={() => setBookingStep('driver')}
                  className="w-full py-3.5 rounded-2xl bg-cyan-400 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-cyan-300 transition-all cursor-pointer"
                >
                  <span>CONTINUE TO DRIVER DETAILS</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {bookingStep === 'driver' && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setBookingStep('confirmed');
                }}
                className="space-y-4"
              >
                <h4 className="font-bold text-white uppercase text-center">Primary Driver Verification</h4>

                <div className="space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Full Driver Name"
                    defaultValue="Marcus Thorne"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                  <input
                    type="email"
                    required
                    placeholder="Driver Email Address"
                    defaultValue="marcus@drivex-fleet.com"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Driver's License Number"
                    defaultValue="DL-889349-US"
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-white"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 rounded-2xl bg-cyan-400 text-black font-black text-xs uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-cyan-300 transition-all cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>CONFIRM & LOCK RESERVATION (${grandTotal})</span>
                </button>
              </form>
            )}

            {bookingStep === 'confirmed' && (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto border border-cyan-400">
                  <Check className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-bold uppercase text-white">RESERVATION CONFIRMED!</h4>
                <p className="text-gray-300 text-xs leading-relaxed">
                  Booking Code <span className="text-cyan-400 font-bold">#DX-{Math.floor(100000 + Math.random() * 900000)}</span> holds your {selectedVehicle.name}. Vehicle will be prepped for pickup at {pickupLocation} on {pickupDate}.
                </p>
                <button
                  onClick={() => setSelectedVehicle(null)}
                  className="px-6 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold"
                >
                  Close Reservation Window
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function VehicleCard({ vehicle, rentalDays, onSelectSpecs, onReserve }) {
  return (
    <div className="group rounded-3xl bg-white/5 border border-white/10 overflow-hidden hover:border-cyan-500/40 transition-all duration-300 flex flex-col justify-between shadow-lg">
      <div className="relative h-60 overflow-hidden bg-black">
        <img
          src={vehicle.img}
          alt={vehicle.name}
          onError={handleImageError}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        <span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-cyan-400 text-[10px] font-mono font-bold uppercase">
          {vehicle.badge}
        </span>
      </div>

      <div className="p-5 space-y-4 flex-1 flex flex-col justify-between font-mono">
        <div>
          <span className="text-[10px] text-gray-400 uppercase">{vehicle.category}</span>
          <h3 className="text-base font-bold group-hover:text-cyan-400 transition-colors">{vehicle.name}</h3>
        </div>

        {/* Specs Pill Summary */}
        <div className="grid grid-cols-3 gap-2 py-2 border-y border-white/10 text-[11px] text-center text-gray-300">
          <div>
            <span className="text-[9px] text-gray-500 block">HP</span>
            <span className="font-bold text-white">{vehicle.hp} HP</span>
          </div>
          <div>
            <span className="text-[9px] text-gray-500 block">0-60mph</span>
            <span className="font-bold text-white">{vehicle.acceleration}</span>
          </div>
          <div>
            <span className="text-[9px] text-gray-500 block">SEATS</span>
            <span className="font-bold text-white">{vehicle.seats}</span>
          </div>
        </div>

        {/* Price & Action */}
        <div className="flex items-center justify-between pt-2">
          <div>
            <span className="text-xl font-black text-cyan-400">${vehicle.dailyRate}</span>
            <span className="text-[10px] text-gray-400 block">/day (${vehicle.dailyRate * rentalDays} total)</span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={onSelectSpecs}
              className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs text-gray-200"
            >
              Specs
            </button>
            <button
              onClick={onReserve}
              className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-black font-bold text-xs uppercase tracking-wider"
            >
              Reserve
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
