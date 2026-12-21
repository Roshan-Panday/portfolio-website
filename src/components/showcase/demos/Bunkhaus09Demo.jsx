import React, { useState, useMemo } from 'react';
import {
  Wifi,
  Check,
  Copy,
  Users,
  Calendar,
  Sparkles,
  QrCode,
  Waves,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const BUNK_UNITS = [
  {
    unit: 'BUNK A · AC MIXED 6-BED',
    beds: [
      { id: 'A1-U', label: 'A1 Upper', rate: 1150, taken: false },
      { id: 'A1-L', label: 'A1 Lower', rate: 1250, taken: true },
      { id: 'A2-U', label: 'A2 Upper', rate: 1150, taken: false },
      { id: 'A2-L', label: 'A2 Lower', rate: 1250, taken: false },
    ],
  },
  {
    unit: 'BUNK B · FEMALE 4-BED',
    beds: [
      { id: 'B1-U', label: 'B1 Upper', rate: 1200, taken: false },
      { id: 'B1-L', label: 'B1 Lower', rate: 1300, taken: false },
      { id: 'B2-U', label: 'B2 Upper', rate: 1200, taken: true },
      { id: 'B2-L', label: 'B2 Lower', rate: 1300, taken: false },
    ],
  },
];

const PRIVATE_PODS = [
  { id: 'POD-01', name: 'Neon Corner Studio Pod', capacity: '2 Guests', rate: 3600, perks: 'En-suite + Desk + Balcony' },
  { id: 'POD-02', name: 'Roofline Loft Pod', capacity: '2 Guests', rate: 4100, perks: 'En-suite + Hammock + Mini Fridge' },
  { id: 'POD-03', name: 'Founder Quad Bunker Pod', capacity: '4 Guests', rate: 6400, perks: '4 Private Bunks + Whiteboard Wall' },
];

const DEFAULT_EVENTS = [
  { id: 'ev-1', day: 'THU 19:30', title: 'Sunset Anjuna Jam & Acoustic Rooftop', rsvps: 24, joined: false },
  { id: 'ev-2', day: 'FRI 07:00', title: 'Dawn Surf & Cold Brew Run', rsvps: 14, joined: false },
  { id: 'ev-3', day: 'SAT 16:00', title: 'Indie Builders Demo Hour + Chai', rsvps: 31, joined: true },
  { id: 'ev-4', day: 'SUN 20:00', title: 'Open-Mic & Vinyl Night', rsvps: 29, joined: false },
];

function DeterministicQR({ seed = 'BH09' }) {
  const cells = useMemo(() => {
    const arr = [];
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 997;
    }
    for (let r = 0; r < 9; r += 1) {
      for (let c = 0; c < 9; c += 1) {
        const isCorner = (r < 3 && c < 3) || (r < 3 && c > 5) || (r > 5 && c < 3);
        const filled = isCorner || ((hash + r * 7 + c * 13) % 2 === 0);
        if (filled) arr.push(`${r}-${c}`);
      }
    }
    return arr;
  }, [seed]);

  return (
    <svg viewBox="0 0 90 90" className="w-20 h-20 border-2 border-[#111111] bg-white p-1 shrink-0" aria-label="Check-in QR code">
      {cells.map((key) => {
        const [r, c] = key.split('-').map(Number);
        return <rect key={key} x={c * 10} y={r * 10} width="9" height="9" fill="#111111" />;
      })}
    </svg>
  );
}

export function Bunkhaus09Demo() {
  const [stayMode, setStayMode] = useDemoStorage('bunkhaus_mode', 'dorm'); // 'dorm' | 'pod'
  const [selectedBeds, setSelectedBeds] = useDemoStorage('bunkhaus_beds', ['A1-U']);
  const [selectedPodId, setSelectedPodId] = useDemoStorage('bunkhaus_pod', 'POD-01');
  const [nights, setNights] = useDemoStorage('bunkhaus_nights', 4);
  const [nomadPass, setNomadPass] = useDemoStorage('bunkhaus_nomad', true);
  const [events, setEvents] = useDemoStorage('bunkhaus_events', DEFAULT_EVENTS);
  const [passes, setPasses] = useDemoStorage('bunkhaus_passes', []);
  const [guestName, setGuestName] = useState('');
  const [error, setError] = useState('');
  const [copiedPass, setCopiedPass] = useState('');

  const toggleBed = (bed) => {
    if (bed.taken) return;
    setSelectedBeds((prev) =>
      prev.includes(bed.id) ? prev.filter((id) => id !== bed.id) : [...prev, bed.id]
    );
  };

  const toggleRsvp = (id) => {
    setEvents((prev) =>
      prev.map((ev) =>
        ev.id === id
          ? {
              ...ev,
              joined: !ev.joined,
              rsvps: ev.joined ? Math.max(0, ev.rsvps - 1) : ev.rsvps + 1,
            }
          : ev
      )
    );
  };

  const pricing = useMemo(() => {
    const safeNights = Math.max(1, Number(nights) || 1);
    const activePod = PRIVATE_PODS.find((p) => p.id === selectedPodId) || PRIVATE_PODS[0];

    let unitCount = 0;
    let nightlyBase = 0;
    if (stayMode === 'dorm') {
      const allBeds = BUNK_UNITS.flatMap((u) => u.beds);
      unitCount = selectedBeds.length;
      nightlyBase = selectedBeds.reduce((sum, id) => {
        const b = allBeds.find((x) => x.id === id);
        return sum + (b ? b.rate : 0);
      }, 0);
    } else {
      unitCount = 1;
      nightlyBase = activePod.rate;
    }

    const staySubtotal = nightlyBase * safeNights;
    const discountRate = stayMode === 'dorm' ? (unitCount >= 5 ? 0.18 : unitCount >= 3 ? 0.12 : 0) : 0;
    const discountINR = Math.round(staySubtotal * discountRate);
    const nomadINR = nomadPass ? 450 * safeNights * Math.max(1, unitCount) : 0;
    const totalINR = Math.max(0, staySubtotal - discountINR + nomadINR);

    return {
      safeNights,
      unitCount,
      staySubtotal,
      discountRate,
      discountINR,
      nomadINR,
      totalINR,
      activePod,
    };
  }, [stayMode, selectedBeds, selectedPodId, nights, nomadPass]);

  const handleGeneratePass = (e) => {
    e.preventDefault();
    if (stayMode === 'dorm' && selectedBeds.length === 0) {
      setError('Pick at least one free bunk bed first!');
      return;
    }
    if (!guestName.trim()) {
      setError('Drop your handle or full name for the check-in pass.');
      return;
    }
    setError('');
    const passId = `BH09-${Math.floor(1000 + Math.random() * 9000)}`;
    const newPass = {
      id: passId,
      guest: guestName.trim(),
      summary:
        stayMode === 'dorm'
          ? `Beds: ${selectedBeds.join(', ')}`
          : `Pod: ${pricing.activePod.name}`,
      nights: pricing.safeNights,
      nomadPass,
      totalINR: pricing.totalINR,
    };
    setPasses((prev) => [newPass, ...prev]);
    setGuestName('');
  };

  const handleCopyPass = async (pass) => {
    const text = `BUNKHAUS 09 GOA PASS\nID: ${pass.id}\nGuest: ${pass.guest}\n${pass.summary}\nNights: ${pass.nights}\nNomad Pass: ${pass.nomadPass ? 'YES' : 'NO'}\nTotal: ₹${pass.totalINR.toLocaleString('en-IN')}`;
    const ok = await copyText(text);
    if (ok) {
      setCopiedPass(pass.id);
      setTimeout(() => setCopiedPass(''), 2000);
    }
  };

  const activePass = passes[0] || null;

  return (
    <div
      className="demo-bunkhaus min-h-full w-full overflow-x-hidden pb-10"
      style={{
        backgroundColor: '#FFFDF5',
        color: '#111111',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      }}
    >
      {/* Top Brutalist Marquee Header */}
      <header className="border-b-[2.5px] border-[#111111] bg-[#C8FF3E] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="px-2.5 py-1 bg-[#111111] text-[#C8FF3E] font-black text-xs uppercase tracking-wider -rotate-2 shrink-0"
          >
            09
          </div>
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight leading-none">
              BUNKHAUS 09 · ANJUNA
            </h1>
            <p className="text-[11px] font-bold uppercase tracking-wider mt-0.5">
              Social Hostel + Co-Live + Surf Rack · Goa
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span
            className="px-3 py-1 bg-[#2552FF] text-white border-[2.5px] border-[#111111] text-xs font-black uppercase rotate-1"
            style={{ boxShadow: '3px 3px 0 #111111' }}
          >
            300 Mbps Fiber
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
        {/* Mode Switcher & Nights Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex border-[2.5px] border-[#111111] bg-white" style={{ boxShadow: '4px 4px 0 #111111' }}>
            <button
              type="button"
              onClick={() => setStayMode('dorm')}
              className="min-h-[44px] px-4 py-2 text-xs font-black uppercase cursor-pointer transition-colors"
              style={{
                backgroundColor: stayMode === 'dorm' ? '#111111' : '#FFFFFF',
                color: stayMode === 'dorm' ? '#C8FF3E' : '#111111',
              }}
            >
              Dorm Beds
            </button>
            <button
              type="button"
              onClick={() => setStayMode('pod')}
              className="min-h-[44px] px-4 py-2 text-xs font-black uppercase cursor-pointer border-l-[2.5px] border-[#111111] transition-colors"
              style={{
                backgroundColor: stayMode === 'pod' ? '#111111' : '#FFFFFF',
                color: stayMode === 'pod' ? '#C8FF3E' : '#111111',
              }}
            >
              Private Pods
            </button>
          </div>

          <div
            className="flex items-center gap-2 bg-white border-[2.5px] border-[#111111] px-3 py-1.5"
            style={{ boxShadow: '4px 4px 0 #111111' }}
          >
            <Calendar className="w-4 h-4" />
            <span className="text-xs font-black uppercase">Nights:</span>
            <button
              type="button"
              onClick={() => setNights((n) => Math.max(1, n - 1))}
              className="w-8 h-8 border-2 border-[#111111] font-black cursor-pointer bg-[#FFFDF5]"
              aria-label="Decrease nights"
            >
              -
            </button>
            <span className="w-7 text-center font-black text-sm">{pricing.safeNights}</span>
            <button
              type="button"
              onClick={() => setNights((n) => Math.min(30, n + 1))}
              className="w-8 h-8 border-2 border-[#111111] font-black cursor-pointer bg-[#C8FF3E]"
              aria-label="Increase nights"
            >
              +
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Visual Bunk Bed Selector / Private Pods + Events Board */}
          <div className="lg:col-span-7 space-y-6">
            {stayMode === 'dorm' ? (
              <div
                className="p-4 sm:p-5 bg-white border-[2.5px] border-[#111111] space-y-4"
                style={{ boxShadow: '5px 5px 0 #111111' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-lg font-black uppercase">Interactive Bunk Map</h2>
                  <div className="flex items-center gap-2 text-[10px] font-black uppercase">
                    <span className="px-2 py-0.5 border-2 border-[#111111] bg-[#FFFDF5]">Free</span>
                    <span className="px-2 py-0.5 border-2 border-[#111111] bg-[#C8FF3E]">Selected</span>
                    <span className="px-2 py-0.5 border-2 border-[#111111] bg-[#111111] text-white">Taken</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {BUNK_UNITS.map((unit) => (
                    <div key={unit.unit} className="p-3 border-[2.5px] border-[#111111] bg-[#FFFDF5] space-y-2.5">
                      <div className="text-[11px] font-black uppercase tracking-wider">{unit.unit}</div>
                      <div className="grid grid-cols-2 gap-2">
                        {unit.beds.map((bed) => {
                          const isSelected = selectedBeds.includes(bed.id);
                          return (
                            <button
                              key={bed.id}
                              type="button"
                              disabled={bed.taken}
                              onClick={() => toggleBed(bed)}
                              className="min-h-[56px] p-2 border-[2.5px] border-[#111111] text-left transition-transform cursor-pointer disabled:cursor-not-allowed active:translate-y-0.5"
                              style={{
                                backgroundColor: bed.taken
                                  ? '#111111'
                                  : isSelected
                                  ? '#C8FF3E'
                                  : '#FFFFFF',
                                color: bed.taken ? '#FFFFFF' : '#111111',
                              }}
                            >
                              <div className="flex items-center justify-between text-xs font-black">
                                <span>{bed.label}</span>
                                {isSelected && <Check className="w-3.5 h-3.5" />}
                              </div>
                              <div className="text-[10px] font-bold opacity-80">
                                {bed.taken ? 'TAKEN' : `₹${bed.rate}/n`}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-[#2552FF] text-white border-[2.5px] border-[#111111] text-xs font-bold flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4" /> Group Bed Discount: 3+ beds = 12% off · 5+ beds = 18% off
                  </span>
                  <span className="px-2 py-0.5 bg-[#C8FF3E] text-[#111111] font-black">
                    {selectedBeds.length} Selected
                  </span>
                </div>
              </div>
            ) : (
              <div
                className="p-4 sm:p-5 bg-white border-[2.5px] border-[#111111] space-y-3"
                style={{ boxShadow: '5px 5px 0 #111111' }}
              >
                <h2 className="text-lg font-black uppercase">Private Pods</h2>
                <div className="space-y-2.5">
                  {PRIVATE_PODS.map((pod) => {
                    const active = pod.id === selectedPodId;
                    return (
                      <button
                        key={pod.id}
                        type="button"
                        onClick={() => setSelectedPodId(pod.id)}
                        className="w-full p-3.5 border-[2.5px] border-[#111111] text-left flex flex-wrap items-center justify-between gap-2 cursor-pointer"
                        style={{ backgroundColor: active ? '#C8FF3E' : '#FFFDF5' }}
                      >
                        <div>
                          <div className="font-black text-sm uppercase">{pod.name}</div>
                          <div className="text-xs font-bold opacity-80">
                            {pod.capacity} · {pod.perks}
                          </div>
                        </div>
                        <div className="font-black text-base">
                          ₹{pod.rate.toLocaleString('en-IN')}/n
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Weekly Events Board with Persisted RSVPs */}
            <div
              className="p-4 sm:p-5 bg-white border-[2.5px] border-[#111111] space-y-3"
              style={{ boxShadow: '5px 5px 0 #111111' }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-black uppercase flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#2552FF]" /> Weekly Events Board
                </h3>
                <span className="text-[11px] font-black uppercase px-2 py-0.5 bg-[#C8FF3E] border-2 border-[#111111]">
                  Live RSVPs
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {events.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-3 border-[2.5px] border-[#111111] bg-[#FFFDF5] flex flex-col justify-between gap-2.5"
                  >
                    <div>
                      <div className="text-[10px] font-black uppercase text-[#2552FF]">{ev.day}</div>
                      <div className="font-black text-xs mt-0.5">{ev.title}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold">{ev.rsvps} going</span>
                      <button
                        type="button"
                        onClick={() => toggleRsvp(ev.id)}
                        className="min-h-[36px] px-3 py-1 border-2 border-[#111111] text-[11px] font-black uppercase cursor-pointer"
                        style={{
                          backgroundColor: ev.joined ? '#111111' : '#C8FF3E',
                          color: ev.joined ? '#C8FF3E' : '#111111',
                        }}
                      >
                        {ev.joined ? 'RSVP’d ✓' : 'RSVP +1'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right: Nomad Pass, Group Calc & Instant Check-In Pass */}
          <div className="lg:col-span-5 space-y-5">
            <div
              className="p-4 sm:p-5 bg-white border-[2.5px] border-[#111111] space-y-4"
              style={{ boxShadow: '5px 5px 0 #111111' }}
            >
              <h3 className="text-lg font-black uppercase border-b-[2.5px] border-[#111111] pb-2">
                Stay Tally &amp; Check-In
              </h3>

              {/* Digital Nomad Pass Toggle */}
              <button
                type="button"
                onClick={() => setNomadPass((v) => !v)}
                className="w-full p-3.5 border-[2.5px] border-[#111111] text-left cursor-pointer flex items-center justify-between gap-2"
                style={{
                  backgroundColor: nomadPass ? '#2552FF' : '#FFFDF5',
                  color: nomadPass ? '#FFFFFF' : '#111111',
                }}
              >
                <div className="space-y-0.5 min-w-0">
                  <div className="font-black text-xs uppercase flex items-center gap-1.5">
                    <Wifi className="w-4 h-4 shrink-0" />
                    <Waves className="w-4 h-4 shrink-0" />
                    <span>Digital Nomad Pass</span>
                  </div>
                  <div className="text-[11px] font-bold opacity-90">
                    Cowork desk + 300 Mbps backup + surfboard rack (+₹450/bed/night)
                  </div>
                </div>
                <span className="px-2 py-1 border-2 border-[#111111] bg-[#C8FF3E] text-[#111111] text-[10px] font-black uppercase shrink-0">
                  {nomadPass ? 'ADDED' : 'ADD'}
                </span>
              </button>

              {/* Price Math */}
              <div className="p-3.5 bg-[#FFFDF5] border-[2.5px] border-[#111111] space-y-1.5 text-xs font-bold">
                <div className="flex justify-between">
                  <span>
                    {stayMode === 'dorm'
                      ? `${selectedBeds.length} Bed(s) × ${pricing.safeNights} nights`
                      : `${pricing.activePod.name} × ${pricing.safeNights} nights`}
                  </span>
                  <span>₹{pricing.staySubtotal.toLocaleString('en-IN')}</span>
                </div>
                {pricing.discountINR > 0 && (
                  <div className="flex justify-between text-[#2552FF]">
                    <span>Group Discount ({Math.round(pricing.discountRate * 100)}% OFF)</span>
                    <span>-₹{pricing.discountINR.toLocaleString('en-IN')}</span>
                  </div>
                )}
                {nomadPass && (
                  <div className="flex justify-between">
                    <span>Digital Nomad Pass</span>
                    <span>+₹{pricing.nomadINR.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="pt-2 border-t-[2.5px] border-[#111111] flex justify-between text-base font-black">
                  <span>TOTAL DUE</span>
                  <span>₹{pricing.totalINR.toLocaleString('en-IN')}</span>
                </div>
              </div>

              {/* Generate Pass Form */}
              <form onSubmit={handleGeneratePass} className="space-y-2.5">
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Your Name / Handle (e.g. Kabir R.)"
                  className="w-full min-h-[44px] px-3 py-2 border-[2.5px] border-[#111111] bg-white text-xs font-bold"
                />
                {error && (
                  <div className="p-2 border-2 border-[#111111] bg-rose-100 text-rose-900 text-xs font-bold">
                    {error}
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full min-h-[46px] px-4 py-2.5 border-[2.5px] border-[#111111] bg-[#C8FF3E] hover:bg-[#b8f028] font-black text-xs uppercase tracking-wider cursor-pointer"
                  style={{ boxShadow: '4px 4px 0 #111111' }}
                >
                  Issue Instant Check-In Pass →
                </button>
              </form>
            </div>

            {/* Instant Check-In Pass with QR SVG */}
            {activePass && (
              <div
                className="p-4 bg-[#C8FF3E] border-[2.5px] border-[#111111] space-y-3"
                style={{ boxShadow: '5px 5px 0 #111111' }}
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-xs font-black uppercase">
                    <QrCode className="w-4 h-4" /> Bunkhaus Check-In Pass
                  </span>
                  <span className="px-2 py-0.5 bg-[#111111] text-[#C8FF3E] font-mono text-xs font-black">
                    {activePass.id}
                  </span>
                </div>

                <div className="flex items-center gap-3">
                  <DeterministicQR seed={activePass.id} />
                  <div className="text-xs font-bold space-y-1 min-w-0">
                    <div className="text-sm font-black uppercase truncate">{activePass.guest}</div>
                    <div className="truncate">{activePass.summary}</div>
                    <div>{activePass.nights} nights · Nomad: {activePass.nomadPass ? 'YES' : 'NO'}</div>
                    <div className="font-black">₹{activePass.totalINR.toLocaleString('en-IN')}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => handleCopyPass(activePass)}
                  className="min-h-[40px] px-3 py-1.5 bg-white border-2 border-[#111111] text-xs font-black uppercase inline-flex items-center gap-1.5 cursor-pointer"
                >
                  {copiedPass === activePass.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPass === activePass.id ? 'Pass Copied' : 'Copy Pass'}</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Bunkhaus09Demo;
