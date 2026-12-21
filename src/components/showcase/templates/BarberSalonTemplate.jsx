import React, { useState, useMemo } from 'react';
import {
  Scissors,
  Calendar,
  Clock,
  UserCheck,
  Star,
  CheckCircle2,
  Sparkles,
  MapPin,
  Phone,
  X,
  ChevronRight,
  ShieldAlert,
  Award
} from 'lucide-react';

const DEFAULT_BARBER_FALLBACK =
  'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&q=80&auto=format&fit=crop';

const SERVICES = [
  {
    id: 'fade-style',
    title: 'Signature Haircut & Skin Fade',
    category: 'Hair Styling',
    duration: '45 mins',
    price: 55,
    description: 'Precision clipper fade, textured shear cut, hot towel neck refresh, and custom matte paste style.'
  },
  {
    id: 'beard-sculpt',
    title: 'Beard Sculpting & Hot Oil Spa',
    category: 'Beard Grooming',
    duration: '30 mins',
    price: 40,
    description: 'Line-up, cheek taper, organic beard conditioning oil treatment, and hot towel steam wrap.'
  },
  {
    id: 'razor-shave',
    title: 'Hot Towel Straight Razor Shave',
    category: 'Shaving',
    duration: '40 mins',
    price: 50,
    description: 'Traditional 3-pass razor shave with pre-shave lather, hot essential oil towels, and cold alum finish.'
  },
  {
    id: 'executive-pkg',
    title: 'The Full Executive Package',
    category: 'VIP Packages',
    duration: '90 mins',
    price: 110,
    description: 'Signature haircut, full beard sculpt or razor shave, charcoal facial mask, and scalp massage.'
  }
];

const STYLISTS = [
  {
    id: 'barber-mateo',
    name: 'Mateo "Razor" Rossi',
    role: 'Master Barber / Founder',
    experience: '14+ Years Exp',
    rating: 5.0,
    specialty: 'Skin Fades & Razor Art',
    image: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&q=80&auto=format&fit=crop'
  },
  {
    id: 'barber-julian',
    name: 'Julian Vance',
    role: 'Senior Stylist',
    experience: '9 Years Exp',
    rating: 4.96,
    specialty: 'Classic Pompadours & Scissors',
    image: 'https://images.unsplash.com/photo-1599351431202-1e0f0137899a?w=1200&q=80&auto=format&fit=crop'
  },
  {
    id: 'barber-viktor',
    name: 'Viktor Thorne',
    role: 'Beard & Shave Specialist',
    experience: '11 Years Exp',
    rating: 4.98,
    specialty: 'Straight Razor & Beard Sculpt',
    image: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=1200&q=80&auto=format&fit=crop'
  }
];

const TIME_SLOTS = ['9:00 AM', '10:15 AM', '11:30 AM', '1:00 PM', '2:30 PM', '4:00 PM', '5:30 PM', '6:45 PM'];

export default function BarberSalonTemplate({ onClose }) {
  // Booking state
  const [selectedService, setSelectedService] = useState(SERVICES[0]);
  const [selectedStylist, setSelectedStylist] = useState(STYLISTS[0]);
  const [appointmentDate, setAppointmentDate] = useState('2026-09-15');
  const [appointmentTime, setAppointmentTime] = useState('11:30 AM');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [bookingRef, setBookingRef] = useState('');

  const handleImageError = (e, fallbackSrc) => {
    e.target.onerror = null;
    e.target.src = fallbackSrc || DEFAULT_BARBER_FALLBACK;
  };

  const handleBookingSubmit = (e) => {
    e.preventDefault();
    if (!clientName || !clientPhone) return;
    setBookingRef('APPT-' + Math.floor(10000 + Math.random() * 90000));
    setIsConfirmed(true);
  };

  const openBookingModal = (service = null, stylist = null) => {
    if (service) setSelectedService(service);
    if (stylist) setSelectedStylist(stylist);
    setIsConfirmed(false);
    setIsModalOpen(true);
  };

  return (
    <div
      className="min-h-screen font-sans text-amber-50 relative selection:bg-amber-500 selection:text-black"
      style={{
        backgroundColor: 'var(--bg, #0b090a)',
        color: 'var(--text, #fefae0)'
      }}
    >
      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-stone-950/90 backdrop-blur-md border-b border-amber-500/20 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-amber-500/20">
            <Scissors className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-serif font-bold tracking-wider text-amber-200">THE GROOMING CO.</h1>
            <p className="text-[10px] font-mono tracking-widest text-amber-400 uppercase">Vintage Gentleman's Lounge</p>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-6 text-xs font-medium text-amber-200/80">
          <a href="#services" className="hover:text-amber-400 transition-colors">Service Menu</a>
          <a href="#barbers" className="hover:text-amber-400 transition-colors">Master Barbers</a>
          <a href="#lounge" className="hover:text-amber-400 transition-colors">The Lounge</a>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => openBookingModal()}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 transition-all shadow-md shadow-amber-500/20"
          >
            Book Appointment
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-stone-300 transition-colors"
              title="Close Template"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative min-h-[500px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=1200&q=80&auto=format&fit=crop"
            alt="Barber Lounge Hero"
            onError={(e) => handleImageError(e, DEFAULT_BARBER_FALLBACK)}
            className="w-full h-full object-cover brightness-[0.35]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b090a] via-transparent to-[#0b090a]/60" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center space-y-6 py-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full border border-amber-500/40 bg-amber-500/10 text-amber-300 text-xs font-mono tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" /> Premium Grooming Since 2012
          </div>
          <h2 className="text-3xl sm:text-5xl lg:text-6xl font-serif font-bold text-white tracking-tight leading-tight">
            Crafting Timeless <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-600">
              Gentleman Elegance
            </span>
          </h2>
          <p className="max-w-lg mx-auto text-xs sm:text-sm text-stone-300 font-light leading-relaxed">
            Experience traditional straight razor shaving, precision fades, and complimentary single malt whiskey in a luxury vintage lounge environment.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <button
              onClick={() => openBookingModal()}
              className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20 flex items-center gap-2"
            >
              Reserve a Chair <ChevronRight className="w-4 h-4" />
            </button>
            <a
              href="#services"
              className="px-6 py-3 rounded-xl bg-stone-900 border border-amber-500/30 hover:bg-stone-800 text-stone-200 font-bold text-xs uppercase tracking-wider transition-all"
            >
              View Service Menu
            </a>
          </div>
        </div>
      </section>

      {/* Services Menu Section */}
      <section id="services" className="max-w-6xl mx-auto px-4 lg:px-8 py-16 space-y-10">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">GROOMING MENU</span>
          <h3 className="text-2xl sm:text-4xl font-serif font-bold text-white">Services & Pricing</h3>
          <p className="text-xs sm:text-sm text-stone-400">All services include hot towel wrap & beverage selection</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SERVICES.map((srv) => (
            <div
              key={srv.id}
              className="p-6 rounded-2xl bg-stone-900/60 border border-amber-500/20 hover:border-amber-400/50 transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest">{srv.category}</span>
                    <h4 className="text-base font-serif font-bold text-white mt-0.5">{srv.title}</h4>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold font-serif text-amber-400">${srv.price}</span>
                    <span className="block text-[10px] font-mono text-stone-400">{srv.duration}</span>
                  </div>
                </div>
                <p className="text-xs text-stone-300 font-light leading-relaxed">{srv.description}</p>
              </div>

              <button
                onClick={() => openBookingModal(srv)}
                className="w-full py-2.5 rounded-xl bg-stone-950 hover:bg-amber-500 text-amber-200 hover:text-stone-950 font-bold text-xs uppercase tracking-wider transition-all border border-amber-500/30 flex items-center justify-center gap-1.5"
              >
                Select & Book Service <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Master Barbers Showcase */}
      <section id="barbers" className="bg-stone-950 border-y border-amber-500/20 py-16 px-4 lg:px-8">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">THE CRAFTSMEN</span>
            <h3 className="text-2xl sm:text-4xl font-serif font-bold text-white">Our Master Barbers</h3>
            <p className="text-xs sm:text-sm text-stone-400">Choose your preferred barber for an individualized consultation</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {STYLISTS.map((barber) => (
              <div
                key={barber.id}
                className="bg-stone-900 border border-stone-800 rounded-2xl overflow-hidden hover:border-amber-500/40 transition-all text-center space-y-4 p-6"
              >
                <div className="w-24 h-24 rounded-full overflow-hidden mx-auto border-2 border-amber-400/40 shadow-xl">
                  <img
                    src={barber.image}
                    alt={barber.name}
                    onError={(e) => handleImageError(e, DEFAULT_BARBER_FALLBACK)}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div>
                  <h4 className="text-lg font-serif font-bold text-white">{barber.name}</h4>
                  <p className="text-xs font-mono text-amber-400 mt-0.5">{barber.role}</p>
                  <p className="text-[10px] text-stone-400 mt-1">{barber.experience} • {barber.specialty}</p>
                </div>

                <div className="flex items-center justify-center gap-1 text-xs text-amber-400 font-bold">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{barber.rating}</span>
                </div>

                <button
                  onClick={() => openBookingModal(null, barber)}
                  className="w-full py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500 border border-amber-500/30 text-amber-300 hover:text-stone-950 text-xs font-bold transition-all"
                >
                  Book with {barber.name.split(' ')[0]}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Appointment Wizard Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg bg-stone-900 border border-amber-500/40 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-stone-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            {!isConfirmed ? (
              <form onSubmit={handleBookingSubmit} className="space-y-4">
                <div>
                  <span className="text-xs font-mono text-amber-400 tracking-widest uppercase">APPOINTMENT WIZARD</span>
                  <h3 className="text-xl font-serif font-bold text-white">Select Date & Time</h3>
                </div>

                {/* Selected Summary Pill */}
                <div className="p-3 rounded-xl bg-stone-950 border border-amber-500/20 text-xs font-mono flex items-center justify-between text-amber-300">
                  <div>
                    <div className="font-bold text-white">{selectedService.title}</div>
                    <div className="text-[10px] text-stone-400">Stylist: {selectedStylist.name}</div>
                  </div>
                  <span className="font-serif font-bold text-amber-400">${selectedService.price}</span>
                </div>

                {/* Date Selection */}
                <div>
                  <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Appointment Date</label>
                  <input
                    type="date"
                    value={appointmentDate}
                    onChange={(e) => setAppointmentDate(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                  />
                </div>

                {/* Time Slots Grid */}
                <div>
                  <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Available Time Slot</label>
                  <div className="grid grid-cols-4 gap-2">
                    {TIME_SLOTS.map((slot) => {
                      const selected = appointmentTime === slot;
                      return (
                        <button
                          type="button"
                          key={slot}
                          onClick={() => setAppointmentTime(slot)}
                          className={`py-2 rounded-lg text-xs font-mono transition-all ${
                            selected
                              ? 'bg-amber-500 text-stone-950 font-bold'
                              : 'bg-stone-950 border border-stone-800 text-stone-300 hover:border-amber-400/50'
                          }`}
                        >
                          {slot}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Contact Inputs */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div>
                    <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Client Name *</label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="Gavin Vance"
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-stone-400 uppercase mb-1">Phone *</label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      placeholder="+1 (555) 345-6789"
                      className="w-full bg-stone-950 border border-stone-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-400"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20"
                >
                  Confirm Chair Booking
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-14 h-14 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-xl font-serif font-bold text-white">Chair Reserved!</h3>
                <p className="text-xs text-stone-300 max-w-xs mx-auto">
                  An SMS confirmation has been dispatched to <span className="text-amber-400 font-mono">{clientPhone}</span>.
                </p>
                <div className="p-3 rounded-xl bg-stone-950 text-xs font-mono text-stone-300 text-left space-y-1 border border-amber-500/30">
                  <div>Ref Code: <span className="text-amber-400 font-bold">{bookingRef}</span></div>
                  <div>Client: {clientName}</div>
                  <div>Service: {selectedService.title} (${selectedService.price})</div>
                  <div>Barber: {selectedStylist.name}</div>
                  <div>Date: {appointmentDate} @ {appointmentTime}</div>
                </div>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="px-6 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 text-white text-xs font-bold"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-amber-500/20 bg-stone-950 py-10 px-4 text-center text-xs text-stone-500 space-y-2">
        <p className="font-serif text-stone-400">The Grooming Co. — Vintage Gentleman's Lounge</p>
        <p className="font-mono text-[10px]">© 2026 The Grooming Co. All rights reserved.</p>
      </footer>
    </div>
  );
}
