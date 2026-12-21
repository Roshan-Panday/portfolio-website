import React, { useState, useMemo } from 'react';
import {
  Compass,
  Calendar,
  Users,
  ShieldCheck,
  Check,
  Copy,
  AlertCircle,
  Flame,
  Waves,
  Bike,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const STAYS = [
  {
    id: 'canvas-tent',
    name: 'Riverside Swiss Canvas Tent',
    rateINR: 3400,
    capacity: 3,
    deck: 'Pebble Beach · Ganga Bend',
    desc: 'Double-layered insulated canvas tent with timber deck, sleeping bags, and river view.',
  },
  {
    id: 'cedar-aframe',
    name: 'Cedar A-Frame Cabin',
    rateINR: 5800,
    capacity: 4,
    deck: 'Lower Pine Terrace',
    desc: 'Steep-pitched Himalayan cedar cabin with attached slate bathroom and brass stove.',
  },
  {
    id: 'ridge-loft',
    name: 'Ridge Timber Loft',
    rateINR: 7900,
    capacity: 4,
    deck: 'Upper Deodar Crest',
    desc: 'Timber-framed glass-gable cabin looking over Shivpuri rapids with private firepit.',
  },
];

const RAFTING_GRADES = [
  { id: 'none', label: 'No Rafting (Camp Only)', km: '0 km', pricePerGuest: 0 },
  { id: 'grade-2', label: 'Grade II · Brahmapuri Gentle Float', km: '9 km', pricePerGuest: 950 },
  { id: 'grade-3', label: 'Grade III+ · Shivpuri Classic Rapids', km: '16 km', pricePerGuest: 1450 },
  { id: 'grade-4', label: 'Grade IV · Marine Drive Expedition', km: '26 km', pricePerGuest: 2200 },
];

const TIMELINE_TABS = {
  gear: {
    label: 'Pre-Arrival Gear',
    items: [
      { time: 'Footwear', note: 'Strap-on river sandals or quick-dry trail shoes (no loose flip-flops on raft).' },
      { time: 'Layers', note: 'Quick-dry shorts/tee for river; fleece jacket for post-18:00 riverside breeze.' },
      { time: 'Dry Bag', note: 'Camp provides 10L dry bags for phones, meds, and spare keys.' },
    ],
  },
  briefing: {
    label: 'River Briefing',
    items: [
      { time: '07:45', note: 'Helmet, PFD life-vest, and paddle sizing check at Shivpuri Put-In.' },
      { time: '08:05', note: 'IRF-certified guide demonstration: forward, back-paddle, and throw-bag rescue.' },
      { time: '10:30', note: 'Hot ginger chai & maggi pit-stop before the Roller Coaster & Golf Course rapids.' },
    ],
  },
  checkin: {
    label: 'Check-In Rules',
    items: [
      { time: '12:30', note: 'Camp check-in, cold-pressed rhododendron welcome drink, and tent allocation.' },
      { time: '22:30', note: 'Acoustic quiet hours along the riverfront (bonfire embers kept warm till 23:30).' },
      { time: '10:30', note: 'Check-out with luggage hold available for morning rafters.' },
    ],
  },
};

function getDefaultDeodarDates() {
  const d1 = new Date();
  d1.setDate(d1.getDate() + 4);
  const d2 = new Date(d1);
  d2.setDate(d1.getDate() + 2);
  return {
    checkIn: d1.toISOString().slice(0, 10),
    checkOut: d2.toISOString().slice(0, 10),
  };
}

export function DeodarRidgeDemo() {
  const defaults = useMemo(getDefaultDeodarDates, []);
  const [stayId, setStayId] = useDemoStorage('deodar_stay', STAYS[1].id);
  const [checkIn, setCheckIn] = useDemoStorage('deodar_checkin', defaults.checkIn);
  const [checkOut, setCheckOut] = useDemoStorage('deodar_checkout', defaults.checkOut);
  const [guests, setGuests] = useDemoStorage('deodar_guests', 4);
  const [raftingId, setRaftingId] = useDemoStorage('deodar_rafting', 'grade-3');
  const [cliffJump, setCliffJump] = useDemoStorage('deodar_cliff', true);
  const [bonfireDinner, setBonfireDinner] = useDemoStorage('deodar_bonfire', true);
  const [bikeCount, setBikeCount] = useDemoStorage('deodar_bikes', 1);
  const [bikeDays, setBikeDays] = useDemoStorage('deodar_bike_days', 2);

  const [timelineTab, setTimelineTab] = useState('briefing');
  const [leaderName, setLeaderName] = useState('');
  const [leaderPhone, setLeaderPhone] = useState('');
  const [formErr, setFormErr] = useState('');
  const [bookings, setBookings] = useDemoStorage('deodar_bookings', []);
  const [copiedRef, setCopiedRef] = useState('');

  const activeStay = useMemo(
    () => STAYS.find((s) => s.id === stayId) || STAYS[0],
    [stayId]
  );

  const pricing = useMemo(() => {
    if (!checkIn || !checkOut) {
      return { valid: false, error: 'Select arrival and departure dates.', nights: 0, hasWeekend: false, staySubtotal: 0, weekendSurge: 0, activitiesTotal: 0, groupDiscount: 0, total: 0, deposit: 0, arrivalBalance: 0 };
    }
    const start = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return { valid: false, error: 'Invalid dates entered.', nights: 0, hasWeekend: false, staySubtotal: 0, weekendSurge: 0, activitiesTotal: 0, groupDiscount: 0, total: 0, deposit: 0, arrivalBalance: 0 };
    }
    const nights = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (nights <= 0) {
      return { valid: false, error: 'Departure must be after arrival date.', nights: 0, hasWeekend: false, staySubtotal: 0, weekendSurge: 0, activitiesTotal: 0, groupDiscount: 0, total: 0, deposit: 0, arrivalBalance: 0 };
    }

    const safeGuests = Math.max(1, Number(guests) || 1);
    const unitsNeeded = Math.ceil(safeGuests / activeStay.capacity);
    let weekendNights = 0;
    const capped = Math.min(nights, 30);
    for (let i = 0; i < capped; i += 1) {
      const cur = new Date(start);
      cur.setDate(start.getDate() + i);
      const d = cur.getDay();
      if (d === 0 || d === 5 || d === 6) weekendNights += 1;
    }

    const baseStay = activeStay.rateINR * unitsNeeded * nights;
    const weekendSurge = Math.round(activeStay.rateINR * unitsNeeded * weekendNights * 0.15);

    const raft = RAFTING_GRADES.find((r) => r.id === raftingId) || RAFTING_GRADES[0];
    const raftCost = raft.pricePerGuest * safeGuests;
    const cliffCost = cliffJump ? 450 * safeGuests : 0;
    const bonfireCost = bonfireDinner ? 650 * safeGuests : 0;
    const bikeCost = Math.max(0, bikeCount) * Math.max(0, bikeDays) * 1100;
    const activitiesTotal = raftCost + cliffCost + bonfireCost + bikeCost;

    const gross = baseStay + weekendSurge + activitiesTotal;
    const groupRate = safeGuests >= 8 ? 0.15 : safeGuests >= 4 ? 0.1 : 0;
    const groupDiscount = Math.round(gross * groupRate);
    const total = Math.max(0, gross - groupDiscount);
    const deposit = Math.round(total * 0.3);
    const arrivalBalance = total - deposit;

    return {
      valid: true,
      error: '',
      nights,
      unitsNeeded,
      hasWeekend: weekendNights > 0,
      weekendNights,
      baseStay,
      weekendSurge,
      activitiesTotal,
      groupRate,
      groupDiscount,
      total,
      deposit,
      arrivalBalance,
      raftLabel: raft.label,
    };
  }, [checkIn, checkOut, guests, activeStay, raftingId, cliffJump, bonfireDinner, bikeCount, bikeDays]);

  const handleBookTrip = (e) => {
    e.preventDefault();
    if (!pricing.valid) {
      setFormErr(pricing.error);
      return;
    }
    if (!leaderName.trim()) {
      setFormErr('Enter the trip leader name.');
      return;
    }
    if (!leaderPhone.trim() || leaderPhone.replace(/\D/g, '').length < 8) {
      setFormErr('Enter a valid phone number for river dispatch.');
      return;
    }
    setFormErr('');
    const ref = `DR-${Math.floor(1000 + Math.random() * 9000)}`;
    setBookings((prev) => [
      {
        ref,
        leader: leaderName.trim(),
        stayName: activeStay.name,
        units: pricing.unitsNeeded,
        checkIn,
        checkOut,
        guests,
        raft: pricing.raftLabel,
        total: pricing.total,
        deposit: pricing.deposit,
        arrivalBalance: pricing.arrivalBalance,
      },
      ...prev,
    ]);
    setLeaderName('');
    setLeaderPhone('');
  };

  const handleCopyTripSlip = async (b) => {
    const slip = [
      `DEODAR RIDGE — RISHIKESH BASECAMP`,
      `Trip Ref: ${b.ref}`,
      `Leader: ${b.leader} (${b.guests} guests)`,
      `Camp: ${b.units} × ${b.stayName}`,
      `Dates: ${b.checkIn} → ${b.checkOut}`,
      `Rafting: ${b.raft}`,
      `Total: ₹${b.total.toLocaleString('en-IN')}`,
      `30% Deposit: ₹${b.deposit.toLocaleString('en-IN')} | On Arrival: ₹${b.arrivalBalance.toLocaleString('en-IN')}`,
    ].join('\n');
    const ok = await copyText(slip);
    if (ok) {
      setCopiedRef(b.ref);
      setTimeout(() => setCopiedRef(''), 2000);
    }
  };

  return (
    <div
      className="demo-deodar min-h-full w-full overflow-x-hidden pb-10"
      style={{
        backgroundColor: '#EFE8DA',
        color: '#172721',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Topographic Pine Header */}
      <header
        className="relative overflow-hidden px-4 sm:px-8 py-6 border-b"
        style={{ backgroundColor: '#172721', color: '#EFE8DA', borderColor: '#2D443B' }}
      >
        <svg viewBox="0 0 600 120" className="absolute inset-0 w-full h-full opacity-20 pointer-events-none" aria-hidden="true">
          <path d="M0 90 Q120 40 240 80 T480 65 T620 85" fill="none" stroke="#EFE8DA" strokeWidth="1.2" />
          <path d="M0 108 Q150 60 300 96 T620 98" fill="none" stroke="#C86A3B" strokeWidth="1.4" />
        </svg>
        <div className="relative z-10 max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-[0.24em]" style={{ color: '#C86A3B' }}>
              Shivpuri Bend · Rishikesh, Uttarakhand
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              Deodar Ridge Basecamp
            </h1>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono">
            <span className="px-3 py-1.5 rounded-sm border" style={{ borderColor: '#426872', backgroundColor: 'rgba(66,104,114,0.25)' }}>
              IRF Level-3 River Guides
            </span>
            <span className="px-3 py-1.5 rounded-sm font-bold" style={{ backgroundColor: '#C86A3B', color: '#172721' }}>
              30% Deposit Lock
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Camp Picker, Activity Builder & Safety Timeline */}
        <div className="lg:col-span-7 space-y-6">
          {/* Cabin/Camp Picker */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                1. Choose Riverside Shelter
              </h2>
              <span className="text-xs font-mono" style={{ color: '#426872' }}>
                Auto-scales units for {guests} guests
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {STAYS.map((s) => {
                const active = s.id === stayId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setStayId(s.id)}
                    className="p-3.5 rounded-sm border text-left transition-all cursor-pointer space-y-1.5"
                    style={{
                      backgroundColor: active ? '#172721' : '#F7F2E8',
                      color: active ? '#EFE8DA' : '#172721',
                      borderColor: active ? '#C86A3B' : '#C9BFA9',
                    }}
                  >
                    <div className="text-[10px] font-mono uppercase tracking-wider" style={{ color: active ? '#C86A3B' : '#426872' }}>
                      {s.deck}
                    </div>
                    <div className="font-bold text-sm leading-snug">{s.name}</div>
                    <p className="text-[11px] opacity-80 leading-relaxed">{s.desc}</p>
                    <div className="pt-1 font-mono text-xs font-bold">
                      ₹{s.rateINR.toLocaleString('en-IN')}/night · {s.capacity} pax
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Multi-Activity Package Builder */}
          <div className="p-4 sm:p-5 rounded-sm border space-y-4 bg-[#F7F2E8]" style={{ borderColor: '#C9BFA9' }}>
            <h3 className="text-lg font-bold inline-flex items-center gap-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              <Waves className="w-5 h-5" style={{ color: '#426872' }} />
              2. Multi-Activity Package Builder
            </h3>

            {/* Rafting Grade Selector */}
            <div className="space-y-2">
              <div className="text-xs font-mono uppercase tracking-wider" style={{ color: '#426872' }}>
                White-Water Rafting Grade
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {RAFTING_GRADES.map((g) => {
                  const active = g.id === raftingId;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => setRaftingId(g.id)}
                      className="min-h-[48px] p-2.5 rounded-sm border text-left text-xs cursor-pointer flex items-center justify-between gap-2"
                      style={{
                        borderColor: active ? '#172721' : '#CFC5AF',
                        backgroundColor: active ? '#E4DCCB' : '#FFFFFF',
                      }}
                    >
                      <div className="min-w-0">
                        <div className="font-bold truncate">{g.label}</div>
                        <div className="text-[10px] font-mono opacity-75">{g.km}</div>
                      </div>
                      <span className="font-mono font-bold shrink-0">
                        {g.pricePerGuest > 0 ? `₹${g.pricePerGuest}` : '₹0'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Extra Activities + Bike/Scooter Rental */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label
                className="p-3 rounded-sm border flex items-center justify-between gap-2 cursor-pointer text-xs bg-white"
                style={{ borderColor: cliffJump ? '#172721' : '#CFC5AF' }}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={cliffJump}
                    onChange={(e) => setCliffJump(e.target.checked)}
                    className="w-4 h-4 accent-[#172721]"
                  />
                  <span className="font-semibold">Cliff Jump &amp; Body Surf</span>
                </span>
                <span className="font-mono font-bold">₹450/g</span>
              </label>

              <label
                className="p-3 rounded-sm border flex items-center justify-between gap-2 cursor-pointer text-xs bg-white"
                style={{ borderColor: bonfireDinner ? '#172721' : '#CFC5AF' }}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={bonfireDinner}
                    onChange={(e) => setBonfireDinner(e.target.checked)}
                    className="w-4 h-4 accent-[#172721]"
                  />
                  <Flame className="w-3.5 h-3.5 text-[#C86A3B]" />
                  <span className="font-semibold">Bonfire Garhwali Dinner</span>
                </span>
                <span className="font-mono font-bold">₹650/g</span>
              </label>
            </div>

            {/* Bike / Scooter Rental */}
            <div className="p-3 rounded-sm border bg-white flex flex-wrap items-center justify-between gap-3" style={{ borderColor: '#CFC5AF' }}>
              <div className="flex items-center gap-2 text-xs">
                <Bike className="w-4 h-4 text-[#C86A3B]" />
                <div>
                  <div className="font-bold">Himalayan / Scooter Rental</div>
                  <div className="text-[11px] opacity-70">₹1,100 per bike / day (helmets included)</div>
                </div>
              </div>
              <div className="flex items-center gap-3 text-xs font-mono">
                <label className="flex items-center gap-1">
                  <span>Qty:</span>
                  <select
                    value={bikeCount}
                    onChange={(e) => setBikeCount(Number(e.target.value))}
                    className="min-h-[38px] px-2 border rounded-sm bg-[#EFE8DA]"
                  >
                    {[0, 1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </label>
                <label className="flex items-center gap-1">
                  <span>Days:</span>
                  <select
                    value={bikeDays}
                    onChange={(e) => setBikeDays(Number(e.target.value))}
                    className="min-h-[38px] px-2 border rounded-sm bg-[#EFE8DA]"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>{n}</option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          </div>

          {/* Interactive Safety & Check-In Timeline Tabs */}
          <div className="p-4 sm:p-5 rounded-sm border space-y-3 bg-[#F7F2E8]" style={{ borderColor: '#C9BFA9' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-bold inline-flex items-center gap-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                <ShieldCheck className="w-4 h-4 text-[#426872]" />
                Safety &amp; Check-In Timeline
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {Object.entries(TIMELINE_TABS).map(([key, tab]) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setTimelineTab(key)}
                    className="min-h-[36px] px-3 py-1 rounded-sm text-[11px] font-mono font-bold cursor-pointer border"
                    style={{
                      backgroundColor: timelineTab === key ? '#172721' : '#FFFFFF',
                      color: timelineTab === key ? '#EFE8DA' : '#172721',
                      borderColor: '#172721',
                    }}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-1">
              {TIMELINE_TABS[timelineTab].items.map((row) => (
                <div key={row.time} className="flex gap-3 p-2.5 bg-white rounded-sm border text-xs" style={{ borderColor: '#DDD4C0' }}>
                  <span className="font-mono font-bold shrink-0 w-16 text-[#C86A3B]">{row.time}</span>
                  <span>{row.note}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Trip Dates, Surge/Discount Math, Deposit Split & History */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 sm:p-5 rounded-sm border space-y-4 bg-[#F7F2E8]" style={{ borderColor: '#172721' }}>
            <h3 className="text-lg font-bold border-b pb-2" style={{ fontFamily: "'Playfair Display', Georgia, serif", borderColor: '#C9BFA9' }}>
              Trip Calculator &amp; Deposit Split
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-mono text-[11px] flex items-center gap-1"><Calendar className="w-3 h-3" /> Check-in</span>
                <input
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 border rounded-sm bg-white"
                />
              </label>
              <label className="space-y-1">
                <span className="font-mono text-[11px]">Check-out</span>
                <input
                  type="date"
                  value={checkOut}
                  onChange={(e) => setCheckOut(e.target.value)}
                  className="w-full min-h-[44px] px-3 py-2 border rounded-sm bg-white"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-mono text-[11px] flex items-center gap-1">
                <Users className="w-3 h-3" /> Group Size (4+ = 10% off · 8+ = 15% off)
              </span>
              <input
                type="number"
                min={1}
                max={24}
                value={guests}
                onChange={(e) => setGuests(Math.max(1, Math.min(24, Number(e.target.value) || 1)))}
                className="w-full min-h-[44px] px-3 py-2 border rounded-sm bg-white font-mono"
              />
            </label>

            {!pricing.valid && (
              <div className="p-2.5 rounded-sm bg-red-50 border border-red-300 text-red-900 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{pricing.error}</span>
              </div>
            )}

            <div className="p-3.5 rounded-sm border bg-white space-y-1.5 text-xs font-mono" style={{ borderColor: '#C9BFA9' }}>
              <div className="flex justify-between">
                <span>{pricing.unitsNeeded} × {activeStay.name} ({pricing.nights}n)</span>
                <span>₹{pricing.baseStay.toLocaleString('en-IN')}</span>
              </div>
              {pricing.weekendSurge > 0 && (
                <div className="flex justify-between text-[#C86A3B]">
                  <span>Weekend Surge (+15% on {pricing.weekendNights} Fri–Sun n)</span>
                  <span>+₹{pricing.weekendSurge.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span>Activities &amp; Rentals</span>
                <span>₹{pricing.activitiesTotal.toLocaleString('en-IN')}</span>
              </div>
              {pricing.groupDiscount > 0 && (
                <div className="flex justify-between text-emerald-800 font-bold">
                  <span>Group Discount ({Math.round(pricing.groupRate * 100)}%)</span>
                  <span>-₹{pricing.groupDiscount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="pt-2 border-t flex justify-between font-bold text-sm" style={{ borderColor: '#C9BFA9' }}>
                <span>Trip Subtotal</span>
                <span>₹{pricing.total.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-1.5 grid grid-cols-2 gap-2 text-[11px]">
                <div className="p-2 rounded-sm bg-[#172721] text-[#EFE8DA]">
                  <span className="block opacity-75">30% Deposit Now</span>
                  <strong>₹{pricing.deposit.toLocaleString('en-IN')}</strong>
                </div>
                <div className="p-2 rounded-sm bg-[#EFE8DA] border border-[#C9BFA9]">
                  <span className="block opacity-75">70% On Arrival</span>
                  <strong>₹{pricing.arrivalBalance.toLocaleString('en-IN')}</strong>
                </div>
              </div>
            </div>

            <form onSubmit={handleBookTrip} className="space-y-2.5">
              <input
                type="text"
                value={leaderName}
                onChange={(e) => setLeaderName(e.target.value)}
                placeholder="Trip Leader Name"
                className="w-full min-h-[44px] px-3 py-2 border rounded-sm bg-white text-xs"
              />
              <input
                type="tel"
                value={leaderPhone}
                onChange={(e) => setLeaderPhone(e.target.value)}
                placeholder="WhatsApp / Mobile Number"
                className="w-full min-h-[44px] px-3 py-2 border rounded-sm bg-white text-xs"
              />
              {formErr && <p className="text-xs text-red-700">{formErr}</p>}
              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-sm font-mono font-bold text-xs uppercase tracking-wider cursor-pointer"
                style={{ backgroundColor: '#C86A3B', color: '#172721' }}
              >
                Lock Basecamp Slot (30% Deposit)
              </button>
            </form>
          </div>

          {bookings.length > 0 && (
            <div className="p-4 rounded-sm border bg-[#F7F2E8] space-y-3" style={{ borderColor: '#172721' }}>
              <div className="text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Compass className="w-4 h-4 text-[#C86A3B]" /> Saved Trip Slips ({bookings.length})
              </div>
              {bookings.map((b) => (
                <div key={b.ref} className="p-3 bg-white border rounded-sm text-xs space-y-1.5" style={{ borderColor: '#C9BFA9' }}>
                  <div className="flex items-center justify-between font-mono font-bold">
                    <span>{b.ref}</span>
                    <span>₹{b.total.toLocaleString('en-IN')}</span>
                  </div>
                  <div>{b.leader} · {b.guests} guests · {b.checkIn}</div>
                  <div className="text-[11px] opacity-75">{b.stayName} + {b.raft}</div>
                  <button
                    type="button"
                    onClick={() => handleCopyTripSlip(b)}
                    className="min-h-[36px] px-3 py-1 border rounded-sm text-[11px] font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ borderColor: '#172721' }}
                  >
                    {copiedRef === b.ref ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedRef === b.ref ? 'Copied Slip' : 'Copy Trip Slip'}</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DeodarRidgeDemo;
