import React, { useState, useMemo } from 'react';
import {
  Sun,
  Moon,
  CloudRain,
  Check,
  Copy,
  Download,
  Calendar,
  Compass,
  AlertCircle,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const VILLAS = [
  {
    id: 'canopy-loft',
    name: 'Canopy Loft',
    elevation: '1,120 m · Shola Canopy',
    weekdayINR: 8800,
    weekendINR: 11200,
    sqft: 620,
    summary: 'Cantilevered cedar-plank loft suspended beside cardamom canopy with skylight roof.',
  },
  {
    id: 'mist-pavilion',
    name: 'Mist Pavilion',
    elevation: '1,180 m · Tea Ridge',
    weekdayINR: 10500,
    weekendINR: 13400,
    sqft: 740,
    summary: 'Minimal limestone pavilion wrapped in operable bamboo louvers and valley veranda.',
  },
  {
    id: 'creek-house',
    name: 'Creek House',
    elevation: '980 m · Kabini Tributary',
    weekdayINR: 7600,
    weekendINR: 9800,
    sqft: 540,
    summary: 'Low-slung stone cottage steps from a seasonal stream with outdoor basalt soak.',
  },
];

const CURATED_RITUALS = [
  { id: 'forest-walk', title: 'Guided Shola Forest Walk (Dawn)', priceINR: 1400, duration: '2.5 hrs' },
  { id: 'farm-breakfast', title: 'Estate Farm-to-Table Breakfast Basket', priceINR: 950, duration: 'Daily' },
  { id: 'ayurveda-bath', title: 'Warm Vetiver & Clay Ayurvedic Bath', priceINR: 2800, duration: '75 mins' },
  { id: 'pottery', title: 'Hand-Built Terracotta Pottery Session', priceINR: 1850, duration: '2 hrs' },
];

const DEFAULT_PACKING = [
  { id: 'rain-shell', label: 'Packable hooded rain shell (mist showers)', checked: true },
  { id: 'trail-shoes', label: 'Grip-sole walking shoes for wet laterite trails', checked: false },
  { id: 'linen-layers', label: 'Breathable cotton/linen layers (17°C–24°C)', checked: false },
  { id: 'leech-socks', label: 'Long trekking socks (provided at reception too)', checked: false },
  { id: 'book', label: 'Offline book — zero TVs inside villas', checked: true },
];

function getDefaultKumoDates() {
  const d1 = new Date();
  d1.setDate(d1.getDate() + 3);
  const d2 = new Date(d1);
  d2.setDate(d1.getDate() + 3);
  return {
    checkIn: d1.toISOString().slice(0, 10),
    checkOut: d2.toISOString().slice(0, 10),
  };
}

function VillaIllustration({ villaId, mood }) {
  const isNight = mood === 'night';
  const bg = isNight ? '#1D2722' : '#E7E4DC';
  const stroke = isNight ? '#C9C4B8' : '#2C3A32';
  const fillMain = isNight ? '#26342D' : '#DCD8CF';
  const windowGlow = isNight ? '#E6B97A' : '#F2F1EC';

  return (
    <svg viewBox="0 0 320 150" className="w-full h-36 sm:h-40 transition-colors duration-300" aria-hidden="true">
      <rect width="320" height="150" fill={bg} />
      {/* Architectural Grid Lines */}
      <line x1="0" y1="120" x2="320" y2="120" stroke={stroke} strokeWidth="1" opacity="0.5" />
      <circle cx={isNight ? 260 : 65} cy="34" r="14" fill={isNight ? '#DFC89D' : '#C9C4B8'} opacity="0.7" />
      {villaId === 'canopy-loft' && (
        <g>
          <line x1="88" y1="98" x2="88" y2="120" stroke={stroke} strokeWidth="2" />
          <line x1="232" y1="98" x2="232" y2="120" stroke={stroke} strokeWidth="2" />
          <rect x="74" y="46" width="172" height="52" fill={fillMain} stroke={stroke} strokeWidth="1.4" />
          <path d="M64 46 L160 22 L256 46 Z" fill="#2C3A32" stroke={stroke} strokeWidth="1.2" />
          <rect x="100" y="58" width="58" height="28" fill={windowGlow} stroke={stroke} strokeWidth="1" />
          <rect x="174" y="58" width="46" height="40" fill="#8E6C52" stroke={stroke} strokeWidth="1" />
        </g>
      )}
      {villaId === 'mist-pavilion' && (
        <g>
          <rect x="52" y="54" width="216" height="66" fill={fillMain} stroke={stroke} strokeWidth="1.4" />
          <line x1="40" y1="54" x2="280" y2="54" stroke={stroke} strokeWidth="3" />
          <rect x="74" y="68" width="76" height="38" fill={windowGlow} stroke={stroke} strokeWidth="1" />
          <rect x="166" y="68" width="76" height="38" fill={windowGlow} stroke={stroke} strokeWidth="1" />
          <line x1="184" y1="68" x2="184" y2="106" stroke={stroke} strokeWidth="1" />
          <line x1="204" y1="68" x2="204" y2="106" stroke={stroke} strokeWidth="1" />
          <line x1="224" y1="68" x2="224" y2="106" stroke={stroke} strokeWidth="1" />
        </g>
      )}
      {villaId === 'creek-house' && (
        <g>
          <path d="M0 132 Q80 124 160 132 T320 132" fill="none" stroke="#8E6C52" strokeWidth="2.5" opacity="0.6" />
          <rect x="64" y="62" width="192" height="58" fill={fillMain} stroke={stroke} strokeWidth="1.4" />
          <path d="M56 62 L160 36 L264 62" fill="none" stroke={stroke} strokeWidth="2.5" />
          <rect x="92" y="76" width="52" height="44" fill="#8E6C52" stroke={stroke} strokeWidth="1" />
          <rect x="164" y="74" width="66" height="28" fill={windowGlow} stroke={stroke} strokeWidth="1" />
        </g>
      )}
    </svg>
  );
}

export function KumoRetreatDemo() {
  const defaults = useMemo(getDefaultKumoDates, []);
  const [selectedVillaId, setSelectedVillaId] = useDemoStorage('kumo_villa', VILLAS[0].id);
  const [mood, setMood] = useDemoStorage('kumo_mood', 'day'); // 'day' | 'night'
  const [activeTab, setActiveTab] = useState('stay'); // 'stay' | 'weather'
  const [checkIn, setCheckIn] = useDemoStorage('kumo_checkin', defaults.checkIn);
  const [checkOut, setCheckOut] = useDemoStorage('kumo_checkout', defaults.checkOut);
  const [guests, setGuests] = useDemoStorage('kumo_guests', 2);
  const [selectedRituals, setSelectedRituals] = useDemoStorage('kumo_rituals', ['forest-walk', 'farm-breakfast']);
  const [packingList, setPackingList] = useDemoStorage('kumo_packing', DEFAULT_PACKING);

  const [guestName, setGuestName] = useState('');
  const [guestContact, setGuestContact] = useState('');
  const [holdError, setHoldError] = useState('');
  const [holds, setHolds] = useDemoStorage('kumo_holds', []);
  const [copiedNotice, setCopiedNotice] = useState(false);

  const activeVilla = useMemo(
    () => VILLAS.find((v) => v.id === selectedVillaId) || VILLAS[0],
    [selectedVillaId]
  );

  // Breakdown Weekend (Fri/Sat/Sun = 5,6,0) vs Weekday (Mon-Thu) nights
  const stayPricing = useMemo(() => {
    if (!checkIn || !checkOut) {
      return { valid: false, error: 'Select arrival and departure dates.', totalNights: 0, weekdayNights: 0, weekendNights: 0, villaTotal: 0, ritualTotal: 0, grandTotal: 0 };
    }
    const start = new Date(`${checkIn}T00:00:00`);
    const end = new Date(`${checkOut}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return { valid: false, error: 'Invalid date selected.', totalNights: 0, weekdayNights: 0, weekendNights: 0, villaTotal: 0, ritualTotal: 0, grandTotal: 0 };
    }
    const diff = Math.round((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
    if (diff <= 0) {
      return { valid: false, error: 'Departure must be after arrival date.', totalNights: 0, weekdayNights: 0, weekendNights: 0, villaTotal: 0, ritualTotal: 0, grandTotal: 0 };
    }

    const cappedNights = Math.min(diff, 30);
    let weekdayNights = 0;
    let weekendNights = 0;
    for (let i = 0; i < cappedNights; i += 1) {
      const cur = new Date(start);
      cur.setDate(start.getDate() + i);
      const day = cur.getDay();
      if (day === 0 || day === 5 || day === 6) weekendNights += 1;
      else weekdayNights += 1;
    }

    const villaTotal =
      weekdayNights * activeVilla.weekdayINR + weekendNights * activeVilla.weekendINR;
    const ritualTotal = selectedRituals.reduce((sum, id) => {
      const r = CURATED_RITUALS.find((x) => x.id === id);
      return sum + (r ? r.priceINR * guests : 0);
    }, 0);

    return {
      valid: true,
      error: '',
      totalNights: diff,
      weekdayNights,
      weekendNights,
      villaTotal,
      ritualTotal,
      grandTotal: villaTotal + ritualTotal,
    };
  }, [checkIn, checkOut, activeVilla, selectedRituals, guests]);

  const toggleRitual = (id) => {
    setSelectedRituals((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const togglePackingItem = (id) => {
    setPackingList((prev) =>
      prev.map((item) => (item.id === id ? { ...item, checked: !item.checked } : item))
    );
  };

  const itinerarySummaryText = useMemo(() => {
    const ritualTitles = selectedRituals
      .map((id) => CURATED_RITUALS.find((r) => r.id === id)?.title)
      .filter(Boolean);
    return [
      `KUMO RETREAT — WAYANAD HILLS`,
      `Villa: ${activeVilla.name} (${activeVilla.elevation})`,
      `Dates: ${checkIn} to ${checkOut} (${stayPricing.weekdayNights} weekday + ${stayPricing.weekendNights} weekend nights)`,
      `Guests: ${guests}`,
      `Curated Rituals: ${ritualTitles.length ? ritualTitles.join(', ') : 'None'}`,
      `Estimated Stay Total: ₹${stayPricing.grandTotal.toLocaleString('en-IN')}`,
    ].join('\n');
  }, [activeVilla, checkIn, checkOut, stayPricing, guests, selectedRituals]);

  const handleCopyItinerary = async () => {
    const ok = await copyText(itinerarySummaryText);
    if (ok) {
      setCopiedNotice(true);
      setTimeout(() => setCopiedNotice(false), 2000);
    }
  };

  const handleDownloadItinerary = () => {
    const blob = new Blob([itinerarySummaryText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kumo-itinerary-${activeVilla.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePlaceHold = (e) => {
    e.preventDefault();
    if (!stayPricing.valid) {
      setHoldError(stayPricing.error);
      return;
    }
    if (!guestName.trim()) {
      setHoldError('Enter your name to place a 24-hour complimentary hold.');
      return;
    }
    if (!guestContact.trim()) {
      setHoldError('Enter a phone number or email for hold confirmation.');
      return;
    }
    setHoldError('');
    const code = `KM-${Math.floor(1000 + Math.random() * 9000)}`;
    setHolds((prev) => [
      {
        code,
        villa: activeVilla.name,
        checkIn,
        checkOut,
        guests,
        guestName: guestName.trim(),
        totalINR: stayPricing.grandTotal,
      },
      ...prev,
    ]);
    setGuestName('');
    setGuestContact('');
  };

  const isNight = mood === 'night';

  return (
    <div
      className="demo-kumo min-h-full w-full overflow-x-hidden transition-colors duration-300"
      style={{
        backgroundColor: isNight ? '#1D2621' : '#F2F1EC',
        color: isNight ? '#EAE8E1' : '#2C3A32',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Razor-sharp Hairline Top Nav */}
      <header
        className="px-4 sm:px-8 py-4 border-b flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}
      >
        <div className="min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-[0.26em]" style={{ color: '#8E6C52' }}>
            Wayanad · Western Ghats · 1,120m
          </div>
          <h1 className="text-xl sm:text-2xl font-semibold tracking-tight">Kumo Botanical Retreat</h1>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setMood((m) => (m === 'day' ? 'night' : 'day'))}
            className="min-h-[42px] px-3.5 py-2 border text-xs font-mono inline-flex items-center gap-2 cursor-pointer"
            style={{
              borderColor: isNight ? '#8E6C52' : '#2C3A32',
              backgroundColor: isNight ? '#2C3A32' : '#DCD8CF',
              color: isNight ? '#F2F1EC' : '#2C3A32',
            }}
          >
            {isNight ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            <span>{isNight ? 'Night Lantern' : 'Daylight Mist'}</span>
          </button>

          <div
            className="inline-flex border text-xs font-mono"
            style={{ borderColor: isNight ? '#37473E' : '#2C3A32' }}
          >
            <button
              type="button"
              onClick={() => setActiveTab('stay')}
              className="min-h-[42px] px-3.5 py-2 cursor-pointer"
              style={{
                backgroundColor: activeTab === 'stay' ? '#2C3A32' : 'transparent',
                color: activeTab === 'stay' ? '#F2F1EC' : 'inherit',
              }}
            >
              Villas &amp; Stay
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('weather')}
              className="min-h-[42px] px-3.5 py-2 cursor-pointer"
              style={{
                backgroundColor: activeTab === 'weather' ? '#2C3A32' : 'transparent',
                color: activeTab === 'weather' ? '#F2F1EC' : 'inherit',
              }}
            >
              Weather &amp; Packing
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 py-6">
        {activeTab === 'weather' ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div
              className="md:col-span-5 p-5 border space-y-4"
              style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono uppercase tracking-wider" style={{ color: '#8E6C52' }}>
                  Live Ridge Microclimate
                </span>
                <CloudRain className="w-5 h-5" style={{ color: '#8E6C52' }} />
              </div>
              <div className="text-4xl font-light tracking-tight">19°C · Light Mist</div>
              <p className="text-xs leading-relaxed opacity-80">
                Early morning fog clears by 09:30. Afternoon drizzle common along the Kabini valley ridge; evenings drop to 16°C.
              </p>
              <div className="grid grid-cols-3 border-t pt-3 text-xs font-mono" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                <div>
                  <span className="block opacity-60 text-[10px]">Humidity</span>
                  <strong>84%</strong>
                </div>
                <div>
                  <span className="block opacity-60 text-[10px]">Trail Grip</span>
                  <strong>Damp</strong>
                </div>
                <div>
                  <span className="block opacity-60 text-[10px]">Sunrise</span>
                  <strong>06:18</strong>
                </div>
              </div>
            </div>

            <div
              className="md:col-span-7 p-5 border space-y-3"
              style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}
            >
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Packing Checklist</h2>
                <span className="text-xs font-mono opacity-75">
                  {packingList.filter((i) => i.checked).length}/{packingList.length} packed
                </span>
              </div>
              <div className="divide-y" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                {packingList.map((item) => (
                  <label
                    key={item.id}
                    className="flex items-center gap-3 py-3 cursor-pointer text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={item.checked}
                      onChange={() => togglePackingItem(item.id)}
                      className="w-4 h-4 accent-[#8E6C52]"
                    />
                    <span className={item.checked ? 'line-through opacity-60' : ''}>
                      {item.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left: Villa Explorer + Curated Stay Builder */}
            <div className="lg:col-span-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 border" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                {VILLAS.map((v) => {
                  const active = v.id === activeVilla.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVillaId(v.id)}
                      className="p-4 text-left border-b sm:border-b-0 sm:border-r last:border-0 cursor-pointer transition-colors"
                      style={{
                        borderColor: isNight ? '#37473E' : '#C9C4B8',
                        backgroundColor: active
                          ? isNight
                            ? '#2C3A32'
                            : '#DCD8CF'
                          : 'transparent',
                      }}
                    >
                      <div className="text-[10px] font-mono uppercase tracking-wider" style={{ color: '#8E6C52' }}>
                        {v.sqft} sq.ft
                      </div>
                      <div className="font-semibold text-base mt-0.5">{v.name}</div>
                      <div className="text-xs font-mono opacity-75 mt-1">
                        ₹{v.weekdayINR.toLocaleString('en-IN')} wkday
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Active Villa Detail & Day/Night Architectural Preview */}
              <div className="border" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                <VillaIllustration villaId={activeVilla.id} mood={mood} />
                <div className="p-4 sm:p-5 border-t space-y-2" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-xl font-semibold">{activeVilla.name}</h2>
                    <span className="text-xs font-mono" style={{ color: '#8E6C52' }}>
                      {activeVilla.elevation}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed opacity-85">{activeVilla.summary}</p>
                  <div className="flex flex-wrap gap-4 pt-2 text-xs font-mono">
                    <span>Mon–Thu: <strong>₹{activeVilla.weekdayINR.toLocaleString('en-IN')}/night</strong></span>
                    <span>Fri–Sun: <strong>₹{activeVilla.weekendINR.toLocaleString('en-IN')}/night</strong></span>
                  </div>
                </div>
              </div>

              {/* Curated Stay Builder */}
              <div className="border p-4 sm:p-5 space-y-3" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold inline-flex items-center gap-2">
                    <Compass className="w-4 h-4" style={{ color: '#8E6C52' }} />
                    Curated Stay Builder
                  </h3>
                  <span className="text-[11px] font-mono opacity-70">Per-guest pricing</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {CURATED_RITUALS.map((ritual) => {
                    const active = selectedRituals.includes(ritual.id);
                    return (
                      <button
                        key={ritual.id}
                        type="button"
                        onClick={() => toggleRitual(ritual.id)}
                        className="p-3 border text-left cursor-pointer transition-colors space-y-1 min-h-[54px]"
                        style={{
                          borderColor: active ? '#8E6C52' : isNight ? '#37473E' : '#C9C4B8',
                          backgroundColor: active
                            ? isNight
                              ? '#2C3A32'
                              : '#DCD8CF'
                            : 'transparent',
                        }}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-semibold">{ritual.title}</span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0" style={{ color: '#8E6C52' }} />}
                        </div>
                        <div className="text-[11px] font-mono opacity-75">
                          ₹{ritual.priceINR.toLocaleString('en-IN')}/guest · {ritual.duration}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right: Seasonal Dates, Itinerary Export & Hold Form */}
            <div className="lg:col-span-5 space-y-4">
              <div className="border p-4 sm:p-5 space-y-4" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                  <span className="text-xs font-mono uppercase tracking-wider inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" style={{ color: '#8E6C52' }} /> Seasonal Stay Ledger
                  </span>
                  <span className="text-xs font-mono">{stayPricing.totalNights} Nights</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <label className="space-y-1">
                    <span className="font-mono text-[11px] opacity-75">Arrival</span>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 border bg-transparent text-xs"
                      style={{ borderColor: isNight ? '#4A5E53' : '#B9B3A5' }}
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="font-mono text-[11px] opacity-75">Departure</span>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full min-h-[44px] px-3 py-2 border bg-transparent text-xs"
                      style={{ borderColor: isNight ? '#4A5E53' : '#B9B3A5' }}
                    />
                  </label>
                </div>

                <label className="block space-y-1 text-xs">
                  <span className="font-mono text-[11px] opacity-75">Guests in Villa</span>
                  <select
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full min-h-[44px] px-3 py-2 border text-xs"
                    style={{
                      borderColor: isNight ? '#4A5E53' : '#B9B3A5',
                      backgroundColor: isNight ? '#1D2621' : '#F2F1EC',
                    }}
                  >
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>
                    ))}
                  </select>
                </label>

                {!stayPricing.valid && (
                  <div className="p-2.5 border border-red-400 text-xs flex items-center gap-2 text-red-700 bg-red-50">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{stayPricing.error}</span>
                  </div>
                )}

                <div className="border-t border-b py-3 space-y-1.5 text-xs font-mono" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                  <div className="flex justify-between">
                    <span>Weekday nights ({stayPricing.weekdayNights})</span>
                    <span>₹{(stayPricing.weekdayNights * activeVilla.weekdayINR).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Weekend nights ({stayPricing.weekendNights})</span>
                    <span>₹{(stayPricing.weekendNights * activeVilla.weekendINR).toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Curated rituals ({selectedRituals.length} × {guests}g)</span>
                    <span>₹{stayPricing.ritualTotal.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t font-bold text-sm" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                    <span>Estimated Total</span>
                    <span>₹{stayPricing.grandTotal.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Copy / Download Itinerary */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleCopyItinerary}
                    className="min-h-[42px] px-3 py-2 border text-xs font-mono inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ borderColor: isNight ? '#4A5E53' : '#2C3A32' }}
                  >
                    {copiedNotice ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedNotice ? 'Copied' : 'Copy Summary'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleDownloadItinerary}
                    className="min-h-[42px] px-3 py-2 border text-xs font-mono inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{ borderColor: isNight ? '#4A5E53' : '#2C3A32' }}
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Save .TXT</span>
                  </button>
                </div>

                {/* Hold Form */}
                <form onSubmit={handlePlaceHold} className="space-y-2.5 pt-1">
                  <input
                    type="text"
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="Your Full Name"
                    className="w-full min-h-[44px] px-3 py-2 border bg-transparent text-xs"
                    style={{ borderColor: isNight ? '#4A5E53' : '#B9B3A5' }}
                  />
                  <input
                    type="text"
                    value={guestContact}
                    onChange={(e) => setGuestContact(e.target.value)}
                    placeholder="Phone or Email for 24h Hold"
                    className="w-full min-h-[44px] px-3 py-2 border bg-transparent text-xs"
                    style={{ borderColor: isNight ? '#4A5E53' : '#B9B3A5' }}
                  />
                  {holdError && <p className="text-xs text-red-600">{holdError}</p>}
                  <button
                    type="submit"
                    className="w-full min-h-[46px] px-4 py-2.5 font-mono text-xs uppercase tracking-widest cursor-pointer"
                    style={{ backgroundColor: '#2C3A32', color: '#F2F1EC' }}
                  >
                    Place 24-Hour Sanctuary Hold
                  </button>
                </form>
              </div>

              {holds.length > 0 && (
                <div className="border p-4 space-y-2" style={{ borderColor: '#8E6C52' }}>
                  <div className="text-[11px] font-mono uppercase tracking-wider" style={{ color: '#8E6C52' }}>
                    Active Holds ({holds.length})
                  </div>
                  {holds.slice(0, 3).map((h) => (
                    <div key={h.code} className="text-xs flex items-center justify-between border-t pt-2" style={{ borderColor: isNight ? '#37473E' : '#C9C4B8' }}>
                      <div>
                        <strong>{h.code}</strong> · {h.villa} ({h.checkIn})
                      </div>
                      <span className="font-mono">₹{h.totalINR.toLocaleString('en-IN')}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default KumoRetreatDemo;
