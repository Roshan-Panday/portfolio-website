import React, { useState, useMemo } from 'react';
import {
  Calendar,
  Users,
  Check,
  Copy,
  Printer,
  X,
  Sparkles,
  Tag,
  BookOpen,
  Trash2,
  MapPin,
  Bed,
  Maximize2,
  AlertCircle,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const SUITES = [
  {
    id: 'pichola-jharokha',
    name: 'Pichola Jharokha Suite',
    view: 'Lake Pichola',
    bed: 'Four-Poster King',
    areaSqFt: 680,
    rateINR: 18500,
    maxGuests: 3,
    bookedDays: [4, 5, 11, 12, 19, 25],
    note: 'Carved sandstone bay window overlooking Lake Pichola with brass soaking tub.',
    features: ['Private Jharokha Alcove', 'Hand-knotted Jaipur Rugs', 'Morning Tea Service'],
  },
  {
    id: 'courtyard-verandah',
    name: 'Champa Courtyard Room',
    view: 'Courtyard Garden',
    bed: 'Twin Canopy',
    areaSqFt: 490,
    rateINR: 7200,
    maxGuests: 2,
    bookedDays: [2, 3, 14, 15, 22],
    note: 'Ground-level lime-plaster sanctuary opening onto frangipani trees and fountain.',
    features: ['Shaded Stone Verandah', '12% GST Tier Eligible', 'Rain Shower Courtyard'],
  },
  {
    id: 'aravalli-zenana',
    name: 'Aravalli Crest Pavilion',
    view: 'Aravalli Crest',
    bed: 'Four-Poster King',
    areaSqFt: 840,
    rateINR: 24000,
    maxGuests: 4,
    bookedDays: [7, 8, 9, 20, 21],
    note: 'Upper-terrace corner suite with sunset plunge terrace and private dining sit-out.',
    features: ['Private Sunset Plunge', 'Butler Pantry', 'Telescope & Brass Bar'],
  },
  {
    id: 'sheesh-mahal-chamber',
    name: 'Marwar Heritage Chamber',
    view: 'Lake Pichola',
    bed: 'Twin Canopy',
    areaSqFt: 560,
    rateINR: 12800,
    maxGuests: 3,
    bookedDays: [1, 10, 16, 17, 27],
    note: 'Restored 19th-century lime-wash frescoes with twin teakwood beds and lake breeze.',
    features: ['Restored Lime Frescoes', 'Teak Writing Desk', 'Evening Flute Recital'],
  },
];

const ADDONS = [
  { id: 'pickup', label: 'Vintage Ambassador Airport Pickup', priceINR: 2800, unit: 'stay' },
  { id: 'hammam', label: 'Royal Saffron Hammam & Spa (60m)', priceINR: 4500, unit: 'guest' },
  { id: 'dinner', label: 'Candlelight Jharokha Tasting Dinner', priceINR: 6200, unit: 'stay' },
];

const USD_RATE = 84;

function addDaysISO(baseIso, days) {
  const d = new Date(`${baseIso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return baseIso;
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

function getDefaultDates() {
  const now = new Date();
  const inDate = new Date(now.getFullYear(), now.getMonth(), Math.min(24, Math.max(2, now.getDate() + 2)));
  const outDate = new Date(inDate);
  outDate.setDate(inDate.getDate() + 2);
  return {
    checkIn: inDate.toISOString().slice(0, 10),
    checkOut: outDate.toISOString().slice(0, 10),
  };
}

function PalaceArchArtwork({ view, active }) {
  const sky =
    view === 'Lake Pichola'
      ? '#DCE7EE'
      : view === 'Aravalli Crest'
      ? '#EFE2CC'
      : '#E5EAD9';
  return (
    <svg viewBox="0 0 260 130" className="w-full h-32 rounded-lg" aria-hidden="true">
      <rect width="260" height="130" fill={sky} />
      <path d="M0 100 Q65 92 130 98 T260 95 L260 130 L0 130 Z" fill="#C9D3D8" opacity="0.6" />
      <rect x="20" y="18" width="220" height="98" fill="#F8F4EC" stroke="#B08D57" strokeWidth="1.5" />
      <path
        d="M52 116 L52 60 Q52 34 86 28 Q120 34 120 60 L120 116 Z"
        fill={active ? '#221914' : '#3A2C24'}
      />
      <path
        d="M140 116 L140 60 Q140 34 174 28 Q208 34 208 60 L208 116 Z"
        fill={active ? '#221914' : '#3A2C24'}
      />
      <circle cx="86" cy="58" r="10" fill="#B08D57" opacity="0.85" />
      <circle cx="174" cy="58" r="10" fill="#B08D57" opacity="0.85" />
      <path d="M58 92 Q86 86 114 92" stroke="#F8F4EC" strokeWidth="1.2" fill="none" opacity="0.6" />
      <path d="M146 92 Q174 86 202 92" stroke="#F8F4EC" strokeWidth="1.2" fill="none" opacity="0.6" />
    </svg>
  );
}

export function DevgarhHouseDemo() {
  const defaults = useMemo(getDefaultDates, []);
  const [currency, setCurrency] = useDemoStorage('devgarh_currency', 'INR');
  const [checkIn, setCheckIn] = useDemoStorage('devgarh_checkin', defaults.checkIn);
  const [checkOut, setCheckOut] = useDemoStorage('devgarh_checkout', defaults.checkOut);
  const [adults, setAdults] = useDemoStorage('devgarh_adults', 2);
  const [children, setChildren] = useDemoStorage('devgarh_children', 0);

  const [viewFilter, setViewFilter] = useState('All');
  const [bedFilter, setBedFilter] = useState('All');
  const [selectedSuiteId, setSelectedSuiteId] = useDemoStorage('devgarh_suite', SUITES[0].id);
  const [selectedAddons, setSelectedAddons] = useDemoStorage('devgarh_addons', ['pickup']);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useDemoStorage('devgarh_promo', '');
  const [promoError, setPromoError] = useState('');

  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [formError, setFormError] = useState('');
  const [bookings, setBookings] = useDemoStorage('devgarh_bookings', []);
  const [latestVoucher, setLatestVoucher] = useState(null);
  const [bookingsDrawerOpen, setBookingsDrawerOpen] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const formatPrice = (inr) => {
    const safe = Number.isFinite(inr) ? inr : 0;
    if (currency === 'USD') {
      return `$${Math.round(safe / USD_RATE).toLocaleString('en-US')}`;
    }
    return `₹${Math.round(safe).toLocaleString('en-IN')}`;
  };

  const filteredSuites = useMemo(() => {
    return SUITES.filter((s) => {
      if (viewFilter !== 'All' && s.view !== viewFilter) return false;
      if (bedFilter !== 'All' && s.bed !== bedFilter) return false;
      return true;
    });
  }, [viewFilter, bedFilter]);

  const activeSuite = useMemo(
    () => SUITES.find((s) => s.id === selectedSuiteId) || SUITES[0],
    [selectedSuiteId]
  );

  const dateValidation = useMemo(() => {
    if (!checkIn || !checkOut) {
      return { valid: false, nights: 0, error: 'Select both check-in and check-out dates.' };
    }
    const start = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return { valid: false, nights: 0, error: 'Invalid date format selected.' };
    }
    const diffDays = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) {
      return { valid: false, nights: 0, error: 'Check-out date must be after check-in date.' };
    }
    return { valid: true, nights: diffDays, error: '' };
  }, [checkIn, checkOut]);

  const totalGuests = Math.max(1, adults + children);
  const capacityExceeded = totalGuests > activeSuite.maxGuests;

  const billing = useMemo(() => {
    const nights = dateValidation.valid ? dateValidation.nights : 0;
    const baseRoomINR = activeSuite.rateINR * nights;
    const addonsINR = selectedAddons.reduce((sum, id) => {
      const item = ADDONS.find((a) => a.id === id);
      if (!item) return sum;
      return sum + (item.unit === 'guest' ? item.priceINR * totalGuests : item.priceINR);
    }, 0);

    let discountINR = 0;
    if (appliedPromo === 'ROYAL10') {
      discountINR = Math.round(baseRoomINR * 0.1);
    } else if (appliedPromo === 'FIRSTSTAY' && baseRoomINR > 0) {
      discountINR = Math.min(baseRoomINR, 3500);
    }

    const discountedRoomINR = Math.max(0, baseRoomINR - discountINR);
    const effectiveNightly = nights > 0 ? discountedRoomINR / nights : activeSuite.rateINR;
    const roomGstRate = effectiveNightly <= 7500 ? 0.12 : 0.18;
    const roomGstINR = Math.round(discountedRoomINR * roomGstRate);
    const addonsGstINR = Math.round(addonsINR * 0.18);
    const grandTotalINR = discountedRoomINR + addonsINR + roomGstINR + addonsGstINR;

    return {
      nights,
      baseRoomINR,
      addonsINR,
      discountINR,
      roomGstRate,
      roomGstINR,
      addonsGstINR,
      grandTotalINR,
    };
  }, [dateValidation, activeSuite, selectedAddons, totalGuests, appliedPromo]);

  const calendarDays = useMemo(() => {
    const base = new Date(`${checkIn || defaults.checkIn}T00:00:00`);
    const year = Number.isNaN(base.getTime()) ? 2026 : base.getFullYear();
    const month = Number.isNaN(base.getTime()) ? 11 : base.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthName = new Date(year, month, 1).toLocaleDateString('en-IN', {
      month: 'long',
      year: 'numeric',
    });

    const list = [];
    for (let d = 1; d <= daysInMonth; d += 1) {
      const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const isBooked = activeSuite.bookedDays.includes(d);
      const isCheckIn = iso === checkIn;
      const isCheckOut = iso === checkOut;
      const isInRange = dateValidation.valid && iso > checkIn && iso < checkOut;
      list.push({ day: d, iso, isBooked, isCheckIn, isCheckOut, isInRange });
    }
    return { monthName, list };
  }, [checkIn, checkOut, defaults.checkIn, activeSuite, dateValidation.valid]);

  const handleCalendarClick = (item) => {
    if (item.isBooked) return;
    if (!checkIn || (checkIn && checkOut && item.iso <= checkIn)) {
      setCheckIn(item.iso);
      setCheckOut(addDaysISO(item.iso, 2));
    } else {
      setCheckOut(item.iso);
    }
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      setPromoError('Enter ROYAL10 or FIRSTSTAY to apply a privilege.');
      return;
    }
    if (code !== 'ROYAL10' && code !== 'FIRSTSTAY') {
      setPromoError(`Code "${code}" is unrecognized. Try ROYAL10 or FIRSTSTAY.`);
      return;
    }
    setPromoError('');
    setAppliedPromo(code);
    setPromoInput('');
  };

  const toggleAddon = (id) => {
    setSelectedAddons((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (!dateValidation.valid) {
      setFormError(dateValidation.error);
      return;
    }
    if (capacityExceeded) {
      setFormError(`${activeSuite.name} accommodates up to ${activeSuite.maxGuests} guests.`);
      return;
    }
    if (!guestName.trim() || guestName.trim().length < 2) {
      setFormError('Please enter the primary guest full name.');
      return;
    }
    if (!guestEmail.trim() || !guestEmail.includes('@')) {
      setFormError('Please enter a valid email address for the palace voucher.');
      return;
    }

    setFormError('');
    const refCode = `DH-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking = {
      ref: refCode,
      suiteId: activeSuite.id,
      suiteName: activeSuite.name,
      view: activeSuite.view,
      checkIn,
      checkOut,
      nights: billing.nights,
      guests: totalGuests,
      guestName: guestName.trim(),
      guestEmail: guestEmail.trim(),
      addons: selectedAddons
        .map((id) => ADDONS.find((a) => a.id === id)?.label)
        .filter(Boolean),
      promo: appliedPromo || 'None',
      totalINR: billing.grandTotalINR,
      createdAt: new Date().toLocaleDateString('en-IN'),
    };
    setBookings((prev) => [newBooking, ...prev]);
    setLatestVoucher(newBooking);
    setGuestName('');
    setGuestEmail('');
  };

  const buildVoucherText = (b) =>
    [
      `DEVGARH HOUSE — UDAIPUR HERITAGE PALACE`,
      `Reservation Ref: ${b.ref}`,
      `Guest: ${b.guestName} (${b.guestEmail})`,
      `Suite: ${b.suiteName} (${b.view})`,
      `Stay: ${b.checkIn} to ${b.checkOut} (${b.nights} nights · ${b.guests} guests)`,
      `Add-ons: ${b.addons.length ? b.addons.join(', ') : 'Room Only'}`,
      `Promo: ${b.promo}`,
      `Total Paid/Due: ${formatPrice(b.totalINR)} (incl. GST)`,
    ].join('\n');

  const handleCopyVoucher = async (b) => {
    const ok = await copyText(buildVoucherText(b));
    if (ok) {
      setCopiedId(b.ref);
      setTimeout(() => setCopiedId(''), 2200);
    }
  };

  const handlePrintVoucher = (b) => {
    const win = window.open('', '_blank', 'width=680,height=760');
    if (!win) {
      window.print();
      return;
    }
    win.document.write(
      `<html><head><title>Devgarh House Voucher ${b.ref}</title></head>` +
        `<body style="font-family:Georgia,serif;background:#F8F4EC;color:#221914;padding:40px;line-height:1.6;">` +
        `<div style="border:2px solid #B08D57;padding:32px;max-width:560px;margin:auto;">` +
        `<div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#8C6A3A;">Udaipur · Lake Pichola</div>` +
        `<h1 style="margin:6px 0 18px;">Devgarh House Voucher</h1>` +
        `<pre style="font-family:monospace;white-space:pre-wrap;font-size:13px;">${buildVoucherText(b)}</pre>` +
        `</div><script>window.print();</script></body></html>`
    );
    win.document.close();
  };

  return (
    <div
      className="demo-devgarh min-h-full w-full overflow-x-hidden"
      style={{
        backgroundColor: '#F8F4EC',
        color: '#221914',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Top Heritage Header */}
      <header
        className="border-b px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: 'rgba(176, 141, 87, 0.35)', backgroundColor: '#F5EFE3' }}
      >
        <div className="min-w-0">
          <div className="text-[10px] uppercase tracking-[0.26em] font-semibold" style={{ color: '#8C6A3A' }}>
            Est. 1842 · Lake Pichola, Udaipur
          </div>
          <h1
            className="text-xl sm:text-2xl font-bold tracking-tight"
            style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
          >
            Devgarh House
          </h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <div
            className="inline-flex rounded-sm border overflow-hidden text-xs font-semibold"
            style={{ borderColor: '#B08D57' }}
            role="group"
            aria-label="Currency toggle"
          >
            <button
              type="button"
              onClick={() => setCurrency('INR')}
              className="min-h-[40px] px-3 py-1.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: currency === 'INR' ? '#221914' : 'transparent',
                color: currency === 'INR' ? '#F8F4EC' : '#221914',
              }}
            >
              ₹ INR
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              className="min-h-[40px] px-3 py-1.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: currency === 'USD' ? '#221914' : 'transparent',
                color: currency === 'USD' ? '#F8F4EC' : '#221914',
              }}
            >
              $ USD
            </button>
          </div>

          <button
            type="button"
            onClick={() => setBookingsDrawerOpen(true)}
            className="min-h-[44px] px-4 py-2 rounded-sm border text-xs font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{
              borderColor: '#221914',
              backgroundColor: bookings.length > 0 ? '#221914' : 'transparent',
              color: bookings.length > 0 ? '#F8F4EC' : '#221914',
            }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>My Bookings ({bookings.length})</span>
          </button>
        </div>
      </header>

      {/* Hero + Quick Booking Strip */}
      <section className="max-w-6xl mx-auto px-4 sm:px-8 pt-7 pb-6 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-[11px] uppercase tracking-[0.24em] font-semibold" style={{ color: '#8C6A3A' }}>
              Private Sandstone Courtyard &amp; Lakefront Suites
            </p>
            <h2
              className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.12]"
              style={{ fontFamily: "'Playfair Display', Georgia, serif" }}
            >
              Quiet Rajasthani craft, facing the morning mist on Pichola.
            </h2>
            <p className="text-sm sm:text-base leading-relaxed max-w-xl" style={{ color: '#56473C' }}>
              Fourteen restored suites around a frangipani courtyard, limestone bathhouses, and slow Mewari courtyard dining.
            </p>
          </div>

          {/* Live Date & Guest Picker */}
          <div
            className="lg:col-span-5 p-4 sm:p-5 rounded-sm border space-y-3"
            style={{ backgroundColor: '#FDFBF6', borderColor: '#B08D57' }}
          >
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider" style={{ color: '#8C6A3A' }}>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" /> Stay Dates
              </span>
              <span>
                {dateValidation.valid ? `${dateValidation.nights} Night${dateValidation.nights > 1 ? 's' : ''}` : 'Check dates'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="block text-[11px] font-semibold space-y-1">
                <span>Check-in</span>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 border rounded-sm text-xs bg-white"
                  style={{ borderColor: '#D6C7AF', color: '#221914' }}
                />
              </label>
              <label className="block text-[11px] font-semibold space-y-1">
                <span>Check-out</span>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 border rounded-sm text-xs bg-white"
                  style={{ borderColor: '#D6C7AF', color: '#221914' }}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block text-[11px] font-semibold space-y-1">
                <span className="inline-flex items-center gap-1"><Users className="w-3 h-3" /> Adults</span>
                <select
                  value={adults}
                  onChange={(e) => setAdults(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 border rounded-sm text-xs bg-white"
                  style={{ borderColor: '#D6C7AF', color: '#221914' }}
                >
                  {[1, 2, 3, 4].map((n) => (
                    <option key={n} value={n}>{n} Adult{n > 1 ? 's' : ''}</option>
                  ))}
                </select>
              </label>
              <label className="block text-[11px] font-semibold space-y-1">
                <span>Children</span>
                <select
                  value={children}
                  onChange={(e) => setChildren(Number(e.target.value))}
                  className="w-full min-h-[44px] px-3 py-2 border rounded-sm text-xs bg-white"
                  style={{ borderColor: '#D6C7AF', color: '#221914' }}
                >
                  {[0, 1, 2].map((n) => (
                    <option key={n} value={n}>{n} Child{n === 1 ? '' : 'ren'}</option>
                  ))}
                </select>
              </label>
            </div>

            {!dateValidation.valid && (
              <div className="p-2.5 rounded-sm text-xs flex items-center gap-2 bg-red-50 border border-red-200 text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{dateValidation.error}</span>
              </div>
            )}
          </div>
        </div>

        {/* Suite Filters & Grid + Interactive Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start pt-2">
          {/* Left: Suites & Availability Calendar */}
          <div className="lg:col-span-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'rgba(176, 141, 87, 0.35)' }}>
              <h3 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Heritage Suites ({filteredSuites.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                <select
                  value={viewFilter}
                  onChange={(e) => setViewFilter(e.target.value)}
                  aria-label="Filter suites by view"
                  className="min-h-[40px] px-3 py-1.5 border rounded-sm text-xs bg-[#FDFBF6]"
                  style={{ borderColor: '#B08D57', color: '#221914' }}
                >
                  <option value="All">All Views</option>
                  <option value="Lake Pichola">Lake Pichola</option>
                  <option value="Courtyard Garden">Courtyard Garden</option>
                  <option value="Aravalli Crest">Aravalli Crest</option>
                </select>
                <select
                  value={bedFilter}
                  onChange={(e) => setBedFilter(e.target.value)}
                  aria-label="Filter suites by bed"
                  className="min-h-[40px] px-3 py-1.5 border rounded-sm text-xs bg-[#FDFBF6]"
                  style={{ borderColor: '#B08D57', color: '#221914' }}
                >
                  <option value="All">All Beds</option>
                  <option value="Four-Poster King">Four-Poster King</option>
                  <option value="Twin Canopy">Twin Canopy</option>
                </select>
              </div>
            </div>

            {filteredSuites.length === 0 ? (
              <div className="p-6 border rounded-sm text-center space-y-2 bg-[#FDFBF6]" style={{ borderColor: '#B08D57' }}>
                <p className="text-sm font-medium">No suites match that view and bed combination.</p>
                <button
                  type="button"
                  onClick={() => { setViewFilter('All'); setBedFilter('All'); }}
                  className="min-h-[40px] px-4 py-1.5 text-xs font-semibold cursor-pointer rounded-sm"
                  style={{ backgroundColor: '#221914', color: '#F8F4EC' }}
                >
                  Show All Suites
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredSuites.map((suite) => {
                  const isSelected = suite.id === activeSuite.id;
                  return (
                    <div
                      key={suite.id}
                      onClick={() => setSelectedSuiteId(suite.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setSelectedSuiteId(suite.id);
                        }
                      }}
                      className="p-3.5 rounded-sm border text-left transition-all cursor-pointer space-y-3"
                      style={{
                        backgroundColor: isSelected ? '#FDFBF6' : '#F5EFE3',
                        borderColor: isSelected ? '#221914' : 'rgba(176, 141, 87, 0.45)',
                        boxShadow: isSelected ? '0 8px 24px rgba(34, 25, 20, 0.08)' : 'none',
                      }}
                    >
                      <PalaceArchArtwork view={suite.view} active={isSelected} />
                      <div className="space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="font-bold text-base leading-snug" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                            {suite.name}
                          </h4>
                          {isSelected && (
                            <span className="px-2 py-0.5 text-[10px] font-bold uppercase shrink-0" style={{ backgroundColor: '#B08D57', color: '#FDFBF6' }}>
                              Selected
                            </span>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]" style={{ color: '#6E5A4C' }}>
                          <span className="inline-flex items-center gap-1"><MapPin className="w-3 h-3" /> {suite.view}</span>
                          <span className="inline-flex items-center gap-1"><Bed className="w-3 h-3" /> {suite.bed}</span>
                          <span className="inline-flex items-center gap-1"><Maximize2 className="w-3 h-3" /> {suite.areaSqFt} sq.ft</span>
                        </div>
                        <p className="text-xs leading-relaxed pt-1" style={{ color: '#4B3D33' }}>
                          {suite.note}
                        </p>
                      </div>
                      <div className="pt-2 border-t flex items-center justify-between" style={{ borderColor: 'rgba(176, 141, 87, 0.3)' }}>
                        <div>
                          <span className="text-base font-bold">{formatPrice(suite.rateINR)}</span>
                          <span className="text-[11px] opacity-75"> / night</span>
                        </div>
                        <span className="text-[11px] font-semibold" style={{ color: '#8C6A3A' }}>
                          Up to {suite.maxGuests} guests
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Suite Availability Calendar */}
            <div className="p-4 sm:p-5 rounded-sm border space-y-3 bg-[#FDFBF6]" style={{ borderColor: 'rgba(176, 141, 87, 0.5)' }}>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-bold text-sm" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                    Suite Availability · {activeSuite.name}
                  </h4>
                  <p className="text-[11px]" style={{ color: '#6E5A4C' }}>
                    {calendarDays.monthName} — Click open dates to update check-in/out
                  </p>
                </div>
                <div className="flex items-center gap-3 text-[10px] font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm inline-block bg-[#221914]" /> Selected
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="w-2.5 h-2.5 rounded-sm inline-block bg-[#E4DDD0] border border-[#C6B8A2]" /> Booked
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
                {calendarDays.list.map((item) => {
                  const selected = item.isCheckIn || item.isCheckOut;
                  return (
                    <button
                      key={item.iso}
                      type="button"
                      disabled={item.isBooked}
                      onClick={() => handleCalendarClick(item)}
                      className="min-h-[36px] rounded-sm font-medium transition-colors border text-[11px] cursor-pointer disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: item.isBooked
                          ? '#E4DDD0'
                          : selected
                          ? '#221914'
                          : item.isInRange
                          ? '#EADCC6'
                          : '#FFFFFF',
                        color: item.isBooked
                          ? '#9E9082'
                          : selected
                          ? '#F8F4EC'
                          : '#221914',
                        borderColor: selected ? '#221914' : '#DDD0BA',
                        textDecoration: item.isBooked ? 'line-through' : 'none',
                      }}
                    >
                      {item.day}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Add-Ons, Promo, GST Breakdown & Reservation Form */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 sm:p-5 rounded-sm border space-y-4 bg-[#FDFBF6]" style={{ borderColor: '#B08D57' }}>
              <h3 className="text-lg font-bold border-b pb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif", borderColor: 'rgba(176, 141, 87, 0.3)' }}>
                Bespoke Stays &amp; Folio Summary
              </h3>

              {/* Add-ons */}
              <div className="space-y-2">
                <div className="text-[11px] uppercase tracking-wider font-semibold" style={{ color: '#8C6A3A' }}>
                  Optional Palace Experiences
                </div>
                {ADDONS.map((addon) => {
                  const checked = selectedAddons.includes(addon.id);
                  return (
                    <label
                      key={addon.id}
                      className="flex items-center justify-between gap-2 p-2.5 rounded-sm border cursor-pointer text-xs"
                      style={{
                        borderColor: checked ? '#221914' : '#E2D5C0',
                        backgroundColor: checked ? '#F5EFE3' : '#FFFFFF',
                      }}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleAddon(addon.id)}
                          className="accent-[#221914] w-4 h-4 shrink-0"
                        />
                        <span className="font-medium truncate">{addon.label}</span>
                      </span>
                      <span className="font-semibold shrink-0">
                        +{formatPrice(addon.priceINR)}{addon.unit === 'guest' ? '/guest' : ''}
                      </span>
                    </label>
                  );
                })}
              </div>

              {/* Promo Code */}
              <form onSubmit={handleApplyPromo} className="space-y-1.5">
                <div className="text-[11px] uppercase tracking-wider font-semibold flex items-center gap-1" style={{ color: '#8C6A3A' }}>
                  <Tag className="w-3 h-3" /> Privilege Code (ROYAL10 / FIRSTSTAY)
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="Enter ROYAL10 or FIRSTSTAY"
                    className="flex-1 min-w-0 min-h-[44px] px-3 py-2 border rounded-sm text-xs bg-white uppercase"
                    style={{ borderColor: '#D6C7AF', color: '#221914' }}
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 py-2 rounded-sm text-xs font-semibold cursor-pointer shrink-0"
                    style={{ backgroundColor: '#221914', color: '#F8F4EC' }}
                  >
                    Apply
                  </button>
                </div>
                {promoError && <p className="text-[11px] text-red-700">{promoError}</p>}
                {appliedPromo && (
                  <div className="flex items-center justify-between text-[11px] px-2.5 py-1.5 rounded-sm bg-emerald-50 border border-emerald-200 text-emerald-900">
                    <span className="inline-flex items-center gap-1 font-semibold">
                      <Check className="w-3.5 h-3.5" /> Code {appliedPromo} active (-{formatPrice(billing.discountINR)})
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedPromo('')}
                      className="underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </form>

              {/* GST Slab Breakdown */}
              <div className="p-3.5 rounded-sm border space-y-1.5 text-xs" style={{ backgroundColor: '#F5EFE3', borderColor: '#D6C7AF' }}>
                <div className="flex justify-between">
                  <span>{activeSuite.name} × {billing.nights} nights</span>
                  <span className="font-semibold">{formatPrice(billing.baseRoomINR)}</span>
                </div>
                {billing.discountINR > 0 && (
                  <div className="flex justify-between text-emerald-800">
                    <span>Privilege ({appliedPromo})</span>
                    <span>-{formatPrice(billing.discountINR)}</span>
                  </div>
                )}
                {billing.addonsINR > 0 && (
                  <div className="flex justify-between">
                    <span>Palace Add-ons ({selectedAddons.length})</span>
                    <span>{formatPrice(billing.addonsINR)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[11px]" style={{ color: '#6E5A4C' }}>
                  <span>Room GST ({Math.round(billing.roomGstRate * 100)}% Indian slab)</span>
                  <span>{formatPrice(billing.roomGstINR)}</span>
                </div>
                {billing.addonsGstINR > 0 && (
                  <div className="flex justify-between text-[11px]" style={{ color: '#6E5A4C' }}>
                    <span>Experiences GST (18%)</span>
                    <span>{formatPrice(billing.addonsGstINR)}</span>
                  </div>
                )}
                <div className="pt-2 border-t flex justify-between items-baseline font-bold text-base" style={{ borderColor: '#C9B79B' }}>
                  <span>Total Folio</span>
                  <span>{formatPrice(billing.grandTotalINR)}</span>
                </div>
              </div>

              {/* Guest Confirmation Form */}
              <form onSubmit={handleConfirmBooking} className="space-y-2.5">
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Primary Guest Full Name"
                  className="w-full min-h-[44px] px-3 py-2 border rounded-sm text-xs bg-white"
                  style={{ borderColor: '#D6C7AF', color: '#221914' }}
                />
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  placeholder="Email for Royal Voucher"
                  className="w-full min-h-[44px] px-3 py-2 border rounded-sm text-xs bg-white"
                  style={{ borderColor: '#D6C7AF', color: '#221914' }}
                />
                {capacityExceeded && (
                  <div className="p-2 text-[11px] bg-amber-50 border border-amber-300 text-amber-900 rounded-sm">
                    Selected party ({totalGuests}) exceeds {activeSuite.name} limit ({activeSuite.maxGuests}). Choose a larger suite or reduce guests.
                  </div>
                )}
                {formError && (
                  <div className="p-2 text-[11px] bg-red-50 border border-red-200 text-red-800 rounded-sm">
                    {formError}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full min-h-[46px] px-4 py-2.5 rounded-sm font-bold text-xs uppercase tracking-[0.16em] cursor-pointer transition-opacity hover:opacity-90"
                  style={{ backgroundColor: '#221914', color: '#F8F4EC' }}
                >
                  Confirm Palace Reservation
                </button>
              </form>
            </div>

            {/* Instant Voucher Preview */}
            {latestVoucher && (
              <div className="p-4 rounded-sm border-2 space-y-3 bg-[#FDFBF6]" style={{ borderColor: '#B08D57' }}>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                    <Sparkles className="w-4 h-4 text-[#B08D57]" /> Reservation Confirmed
                  </span>
                  <span className="font-mono text-xs font-bold px-2 py-0.5 bg-[#221914] text-[#F8F4EC]">
                    {latestVoucher.ref}
                  </span>
                </div>
                <div className="text-xs space-y-1" style={{ color: '#4B3D33' }}>
                  <div><strong>{latestVoucher.suiteName}</strong> · {latestVoucher.nights} nights</div>
                  <div>{latestVoucher.checkIn} → {latestVoucher.checkOut} · {latestVoucher.guests} guests</div>
                  <div>Folio Total: <strong>{formatPrice(latestVoucher.totalINR)}</strong></div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyVoucher(latestVoucher)}
                    className="min-h-[40px] px-3 py-1.5 rounded-sm border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ borderColor: '#221914' }}
                  >
                    {copiedId === latestVoucher.ref ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedId === latestVoucher.ref ? 'Copied' : 'Copy Voucher'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrintVoucher(latestVoucher)}
                    className="min-h-[40px] px-3 py-1.5 rounded-sm text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: '#B08D57', color: '#FDFBF6' }}
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>Print Voucher</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Persisted My Bookings Drawer */}
      {bookingsDrawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div
            className="w-full max-w-md h-full overflow-y-auto p-5 space-y-4 shadow-2xl"
            style={{ backgroundColor: '#F8F4EC', color: '#221914' }}
          >
            <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: '#B08D57' }}>
              <h3 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                My Palace Bookings ({bookings.length})
              </h3>
              <button
                type="button"
                onClick={() => setBookingsDrawerOpen(false)}
                aria-label="Close bookings drawer"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-sm border cursor-pointer"
                style={{ borderColor: '#B08D57' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {bookings.length === 0 ? (
              <p className="text-sm py-8 text-center" style={{ color: '#6E5A4C' }}>
                No reservations saved yet. Confirm a suite to store your palace voucher here.
              </p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => (
                  <div
                    key={b.ref}
                    className="p-3.5 rounded-sm border space-y-2 bg-[#FDFBF6]"
                    style={{ borderColor: '#B08D57' }}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold">{b.ref}</span>
                      <span className="text-xs font-bold">{formatPrice(b.totalINR)}</span>
                    </div>
                    <div className="text-sm font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                      {b.suiteName}
                    </div>
                    <div className="text-xs" style={{ color: '#56473C' }}>
                      {b.guestName} · {b.checkIn} → {b.checkOut} ({b.nights}n)
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopyVoucher(b)}
                        className="min-h-[36px] px-2.5 py-1 rounded-sm border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: '#221914' }}
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedId === b.ref ? 'Copied' : 'Copy'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setBookings((prev) => prev.filter((item) => item.ref !== b.ref))
                        }
                        className="min-h-[36px] px-2.5 py-1 rounded-sm border border-red-300 text-red-800 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ml-auto"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Cancel Stay</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default DevgarhHouseDemo;
