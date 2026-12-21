import React, { useState, useEffect, useMemo } from 'react';
import {
  Monitor,
  Users,
  Clock,
  Check,
  Copy,
  AlertCircle,
  Ticket,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const VENUES = [
  {
    id: 'pc-arena',
    name: 'PC Arena Stations',
    slotLabel: '2-Hr Tactical Session',
    seats: [
      { id: 'V1', label: 'VIP-01', tier: 'VIP', rate: 450, x: 20, y: 20, w: 56, h: 34 },
      { id: 'V2', label: 'VIP-02', tier: 'VIP', rate: 450, x: 86, y: 20, w: 56, h: 34 },
      { id: 'V3', label: 'VIP-03', tier: 'VIP', rate: 450, x: 152, y: 20, w: 56, h: 34 },
      { id: 'V4', label: 'VIP-04', tier: 'VIP', rate: 450, x: 218, y: 20, w: 56, h: 34 },
      { id: 'P1', label: 'RIG-05', tier: 'STD', rate: 260, x: 20, y: 74, w: 56, h: 34 },
      { id: 'P2', label: 'RIG-06', tier: 'STD', rate: 260, x: 86, y: 74, w: 56, h: 34 },
      { id: 'P3', label: 'RIG-07', tier: 'STD', rate: 260, x: 152, y: 74, w: 56, h: 34 },
      { id: 'P4', label: 'RIG-08', tier: 'STD', rate: 260, x: 218, y: 74, w: 56, h: 34 },
      { id: 'P5', label: 'RIG-09', tier: 'STD', rate: 260, x: 20, y: 120, w: 56, h: 34 },
      { id: 'P6', label: 'RIG-10', tier: 'STD', rate: 260, x: 86, y: 120, w: 56, h: 34 },
      { id: 'P7', label: 'RIG-11', tier: 'STD', rate: 260, x: 152, y: 120, w: 56, h: 34 },
      { id: 'P8', label: 'RIG-12', tier: 'STD', rate: 260, x: 218, y: 120, w: 56, h: 34 },
    ],
  },
  {
    id: 'turf-bay',
    name: 'Box Cricket / Futsal Turf',
    slotLabel: '60-Min Pitch Block',
    seats: [
      { id: 'T-A', label: 'PITCH A (18:00)', tier: 'STD', rate: 1400, x: 20, y: 22, w: 122, h: 56 },
      { id: 'T-B', label: 'PITCH B (18:00)', tier: 'STD', rate: 1400, x: 152, y: 22, w: 122, h: 56 },
      { id: 'T-C', label: 'FLOODLIT A (20:00)', tier: 'VIP', rate: 1850, x: 20, y: 92, w: 122, h: 56 },
      { id: 'T-D', label: 'FLOODLIT B (20:00)', tier: 'VIP', rate: 1850, x: 152, y: 92, w: 122, h: 56 },
    ],
  },
  {
    id: 'watch-hall',
    name: 'Watch-Party Screening Hall',
    slotLabel: 'Live Finals Screening',
    seats: [
      { id: 'R1', label: 'REC-1', tier: 'VIP', rate: 650, x: 32, y: 24, w: 68, h: 36 },
      { id: 'R2', label: 'REC-2', tier: 'VIP', rate: 650, x: 112, y: 24, w: 68, h: 36 },
      { id: 'R3', label: 'REC-3', tier: 'VIP', rate: 650, x: 192, y: 24, w: 68, h: 36 },
      { id: 'S1', label: 'ROW B1', tier: 'STD', rate: 390, x: 20, y: 78, w: 56, h: 34 },
      { id: 'S2', label: 'ROW B2', tier: 'STD', rate: 390, x: 86, y: 78, w: 56, h: 34 },
      { id: 'S3', label: 'ROW B3', tier: 'STD', rate: 390, x: 152, y: 78, w: 56, h: 34 },
      { id: 'S4', label: 'ROW B4', tier: 'STD', rate: 390, x: 218, y: 78, w: 56, h: 34 },
      { id: 'S5', label: 'ROW C1', tier: 'STD', rate: 340, x: 20, y: 122, w: 56, h: 34 },
      { id: 'S6', label: 'ROW C2', tier: 'STD', rate: 340, x: 86, y: 122, w: 56, h: 34 },
      { id: 'S7', label: 'ROW C3', tier: 'STD', rate: 340, x: 152, y: 122, w: 56, h: 34 },
      { id: 'S8', label: 'ROW C4', tier: 'STD', rate: 340, x: 218, y: 122, w: 56, h: 34 },
    ],
  },
];

const GEAR_ADDONS = [
  { id: 'controller', label: 'Pro Hall-Effect Controller', price: 150 },
  { id: 'oled-240', label: '240Hz OLED Monitor Swap', price: 220 },
  { id: 'jerseys', label: 'Match Bibs & Grip Socks', price: 180 },
  { id: 'snack-box', label: 'Loaded Fries & Cold Brew', price: 290 },
];

export function ArenaXDemo() {
  const [venueId, setVenueId] = useDemoStorage('arenax_venue', VENUES[0].id);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [holdSeconds, setHoldSeconds] = useState(600);
  const [selectedGear, setSelectedGear] = useDemoStorage('arenax_gear', ['snack-box']);
  const [splitEnabled, setSplitEnabled] = useDemoStorage('arenax_split', true);
  const [splitPlayers, setSplitPlayers] = useDemoStorage('arenax_players', 4);
  const [captainName, setCaptainName] = useState('');
  const [err, setErr] = useState('');

  const [bookedByVenue, setBookedByVenue] = useDemoStorage('arenax_booked', {
    'pc-arena': ['V2', 'P3'],
    'turf-bay': ['T-B'],
    'watch-hall': ['R2', 'S3'],
  });
  const [passes, setPasses] = useDemoStorage('arenax_passes', []);
  const [copiedId, setCopiedId] = useState('');

  const activeVenue = useMemo(
    () => VENUES.find((v) => v.id === venueId) || VENUES[0],
    [venueId]
  );

  // Reset seat selection & hold clock when switching venue
  const handleSwitchVenue = (id) => {
    setVenueId(id);
    setSelectedSeats([]);
    setHoldSeconds(600);
    setErr('');
  };

  // Live 10:00 hold countdown when seats are held
  useEffect(() => {
    if (selectedSeats.length === 0) return undefined;
    const timer = setInterval(() => {
      setHoldSeconds((s) => {
        if (s <= 1) {
          setSelectedSeats([]);
          return 600;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [selectedSeats.length]);

  const takenSet = useMemo(
    () => new Set(bookedByVenue[activeVenue.id] || []),
    [bookedByVenue, activeVenue.id]
  );

  const toggleSeat = (seat) => {
    if (takenSet.has(seat.id)) return;
    setErr('');
    setSelectedSeats((prev) => {
      const next = prev.includes(seat.id)
        ? prev.filter((x) => x !== seat.id)
        : [...prev, seat.id];
      if (prev.length === 0 && next.length > 0) setHoldSeconds(600);
      return next;
    });
  };

  const toggleGear = (id) => {
    setSelectedGear((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const tally = useMemo(() => {
    const seatObjs = selectedSeats
      .map((id) => activeVenue.seats.find((s) => s.id === id))
      .filter(Boolean);
    const seatsTotal = seatObjs.reduce((s, x) => s + x.rate, 0);
    const gearTotal =
      seatObjs.length > 0
        ? selectedGear.reduce((s, id) => s + (GEAR_ADDONS.find((g) => g.id === id)?.price || 0), 0)
        : 0;
    const total = seatsTotal + gearTotal;
    const safePlayers = Math.max(1, Number(splitPlayers) || 1);
    const perPlayer = splitEnabled ? Math.ceil(total / safePlayers) : total;
    return { seatObjs, seatsTotal, gearTotal, total, safePlayers, perPlayer };
  }, [selectedSeats, activeVenue, selectedGear, splitEnabled, splitPlayers]);

  const handleLockBooking = (e) => {
    e.preventDefault();
    if (selectedSeats.length === 0) {
      setErr('Select at least one station, pitch, or seat on the map.');
      return;
    }
    if (selectedSeats.some((id) => takenSet.has(id))) {
      setErr('One or more selected slots are already booked.');
      return;
    }
    if (!captainName.trim()) {
      setErr('Enter captain / squad name to issue pass.');
      return;
    }
    setErr('');
    const ticketId = `AX-${Math.floor(1000 + Math.random() * 9000)}`;
    const pass = {
      id: ticketId,
      venue: activeVenue.name,
      seats: [...selectedSeats],
      captain: captainName.trim(),
      total: tally.total,
      perPlayer: tally.perPlayer,
      players: splitEnabled ? tally.safePlayers : 1,
    };
    setBookedByVenue((prev) => ({
      ...prev,
      [activeVenue.id]: [...(prev[activeVenue.id] || []), ...selectedSeats],
    }));
    setPasses((prev) => [pass, ...prev]);
    setSelectedSeats([]);
    setCaptainName('');
  };

  const handleCopyPass = async (p) => {
    const text = `ARENAX TACTICAL PASS\nTicket: ${p.id}\nVenue: ${p.venue}\nSlots: ${p.seats.join(', ')}\nCaptain: ${p.captain}\nTotal: ₹${p.total} (${p.players}p -> ₹${p.perPlayer}/player)`;
    const ok = await copyText(text);
    if (ok) {
      setCopiedId(p.id);
      setTimeout(() => setCopiedId(''), 2000);
    }
  };

  const mins = String(Math.floor(holdSeconds / 60)).padStart(2, '0');
  const secs = String(holdSeconds % 60).padStart(2, '0');

  return (
    <div
      className="demo-arenax min-h-full w-full overflow-x-hidden pb-12 font-mono"
      style={{
        backgroundColor: '#101417',
        color: '#E6EEF2',
      }}
    >
      {/* Broadcast Tactical Header */}
      <header className="border-b border-[#263139] bg-[#161C21] px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-[10px] uppercase tracking-[0.26em] text-[#00D4B1]">
            Indiranagar Hub · 10Gbps LAN · Floodlit Turf
          </div>
          <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
            ARENAX // BOOKING TERMINAL
          </h1>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span
            className="px-3 py-1.5 rounded border flex items-center gap-1.5 font-bold"
            style={{
              borderColor: selectedSeats.length > 0 ? '#F59E0B' : '#263139',
              backgroundColor: selectedSeats.length > 0 ? 'rgba(245, 158, 11, 0.14)' : '#101417',
              color: selectedSeats.length > 0 ? '#F59E0B' : '#94A3B8',
            }}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{selectedSeats.length > 0 ? `HOLD ${mins}:${secs}` : 'HOLD READY 10:00'}</span>
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
        {/* Venue Switcher */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          {VENUES.map((v) => {
            const active = v.id === activeVenue.id;
            return (
              <button
                key={v.id}
                type="button"
                onClick={() => handleSwitchVenue(v.id)}
                className="min-h-[42px] px-4 py-2 rounded border text-xs font-bold uppercase whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                style={{
                  backgroundColor: active ? '#00D4B1' : '#1D252B',
                  color: active ? '#101417' : '#E6EEF2',
                  borderColor: active ? '#00D4B1' : '#2B363E',
                }}
              >
                {v.name}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Live SVG Seat / PC / Turf Grid */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-4 rounded-lg border border-[#2B363E] bg-[#1D252B] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#00D4B1] flex items-center gap-1.5">
                  <Monitor className="w-4 h-4" /> {activeVenue.name} · {activeVenue.slotLabel}
                </span>
                <div className="flex flex-wrap gap-2.5 text-[10px]">
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 inline-block bg-[#101417] border border-[#00D4B1]/50" /> Available</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 inline-block bg-[#101417] border border-[#F59E0B]" /> VIP</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 inline-block bg-[#00D4B1]" /> Selected</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 inline-block bg-[#2C353D]" /> Booked</span>
                </div>
              </div>

              <svg viewBox="0 0 294 172" className="w-full h-56 sm:h-64 rounded border border-[#2B363E] bg-[#101417]">
                <text x="147" y="12" textAnchor="middle" fontSize="6.5" fill="#94A3B8">
                  STAGE / SCREEN / NORTH TOUCHLINE
                </text>
                {activeVenue.seats.map((seat) => {
                  const isBooked = takenSet.has(seat.id);
                  const isSelected = selectedSeats.includes(seat.id);
                  const isVip = seat.tier === 'VIP';
                  return (
                    <g
                      key={seat.id}
                      onClick={() => toggleSeat(seat)}
                      className={isBooked ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'}
                    >
                      <rect
                        x={seat.x}
                        y={seat.y}
                        width={seat.w}
                        height={seat.h}
                        rx="3"
                        fill={isBooked ? '#2A333B' : isSelected ? '#00D4B1' : '#161D23'}
                        stroke={isSelected ? '#FFFFFF' : isVip ? '#F59E0B' : '#00D4B1'}
                        strokeOpacity={isBooked ? 0.25 : 0.85}
                        strokeWidth={isSelected ? '1.8' : '1'}
                      />
                      <text
                        x={seat.x + seat.w / 2}
                        y={seat.y + seat.h / 2 - 2}
                        textAnchor="middle"
                        fontSize="7.2"
                        fontWeight="bold"
                        fill={isSelected ? '#101417' : '#FFFFFF'}
                      >
                        {seat.label}
                      </text>
                      <text
                        x={seat.x + seat.w / 2}
                        y={seat.y + seat.h / 2 + 9}
                        textAnchor="middle"
                        fontSize="6.2"
                        fill={isSelected ? '#101417' : isVip ? '#F59E0B' : '#00D4B1'}
                      >
                        {isBooked ? 'BOOKED' : `₹${seat.rate}`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Gear Add-ons */}
            <div className="p-4 rounded-lg border border-[#2B363E] bg-[#1D252B] space-y-2.5">
              <div className="text-xs font-bold uppercase text-[#00D4B1]">Tactical Gear &amp; Fuel Add-Ons</div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {GEAR_ADDONS.map((g) => {
                  const active = selectedGear.includes(g.id);
                  return (
                    <button
                      key={g.id}
                      type="button"
                      onClick={() => toggleGear(g.id)}
                      className="min-h-[44px] px-3 py-2 rounded border text-left text-xs flex items-center justify-between gap-2 cursor-pointer"
                      style={{
                        backgroundColor: active ? '#101417' : '#161C21',
                        borderColor: active ? '#00D4B1' : '#2B363E',
                      }}
                    >
                      <span className="truncate">{g.label}</span>
                      <span className="text-[#00D4B1] font-bold shrink-0">+₹{g.price}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right: Split-Per-Player Calc, Lock Pass & Issued Passes */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 sm:p-5 rounded-lg border border-[#00D4B1]/50 bg-[#1D252B] space-y-4">
              <div className="flex items-center justify-between border-b border-[#2B363E] pb-2">
                <span className="text-sm font-bold text-white uppercase">Checkout &amp; Squad Split</span>
                <span className="text-xs text-[#00D4B1]">{selectedSeats.length} Selected</span>
              </div>

              {/* Split-Per-Player Toggle */}
              <div className="p-3 rounded border border-[#2B363E] bg-[#101417] space-y-2.5 text-xs">
                <label className="flex items-center justify-between gap-2 cursor-pointer">
                  <span className="inline-flex items-center gap-1.5 font-bold">
                    <Users className="w-4 h-4 text-[#00D4B1]" /> Split-Per-Player Mode
                  </span>
                  <input
                    type="checkbox"
                    checked={splitEnabled}
                    onChange={(e) => setSplitEnabled(e.target.checked)}
                    className="w-4 h-4 accent-[#00D4B1]"
                  />
                </label>
                {splitEnabled && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-slate-400">Friends in squad:</span>
                    <div className="flex items-center gap-2">
                      <button type="button" onClick={() => setSplitPlayers((p) => Math.max(1, p - 1))} className="w-8 h-8 border border-[#2B363E] bg-[#1D252B] rounded cursor-pointer">-</button>
                      <span className="w-6 text-center font-bold">{tally.safePlayers}</span>
                      <button type="button" onClick={() => setSplitPlayers((p) => Math.min(12, p + 1))} className="w-8 h-8 border border-[#2B363E] bg-[#1D252B] rounded cursor-pointer">+</button>
                    </div>
                  </div>
                )}
              </div>

              <div className="p-3 rounded border border-[#2B363E] bg-[#101417] space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span>Slots ({tally.seatObjs.map((s) => s.label).join(', ') || 'None'})</span>
                  <span>₹{tally.seatsTotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Gear Add-Ons</span>
                  <span>₹{tally.gearTotal}</span>
                </div>
                <div className="pt-2 border-t border-[#2B363E] flex justify-between font-bold text-sm text-white">
                  <span>Gross Total</span>
                  <span>₹{tally.total}</span>
                </div>
                {splitEnabled && (
                  <div className="flex justify-between text-[#00D4B1] font-bold">
                    <span>Per Player (÷ {tally.safePlayers})</span>
                    <span>₹{tally.perPlayer} / head</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleLockBooking} className="space-y-2.5 text-xs">
                <input
                  type="text"
                  value={captainName}
                  onChange={(e) => setCaptainName(e.target.value)}
                  placeholder="Captain / Player Handle"
                  className="w-full min-h-[44px] px-3 border border-[#2B363E] rounded bg-[#101417] text-white"
                />
                {err && (
                  <div className="p-2 rounded border border-[#F59E0B] bg-[#F59E0B]/10 text-[#F59E0B] flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{err}</span>
                  </div>
                )}
                <button
                  type="submit"
                  className="w-full min-h-[46px] px-4 py-2.5 rounded bg-[#00D4B1] hover:bg-[#00bfa0] text-[#101417] font-black uppercase tracking-wider cursor-pointer"
                >
                  Issue Tactical Pass · ₹{tally.total}
                </button>
              </form>
            </div>

            {passes.length > 0 && (
              <div className="p-4 rounded-lg border border-[#2B363E] bg-[#1D252B] space-y-2.5 text-xs">
                <div className="text-[#00D4B1] font-bold uppercase flex items-center gap-1.5">
                  <Ticket className="w-4 h-4" /> Locked Passes ({passes.length})
                </div>
                {passes.slice(0, 3).map((p) => (
                  <div key={p.id} className="p-3 rounded border border-[#2B363E] bg-[#101417] space-y-1">
                    <div className="flex items-center justify-between font-bold text-white">
                      <span>{p.id} · {p.captain}</span>
                      <span>₹{p.total}</span>
                    </div>
                    <div className="text-slate-400">{p.venue}: {p.seats.join(', ')}</div>
                    <button
                      type="button"
                      onClick={() => handleCopyPass(p)}
                      className="min-h-[34px] px-2.5 py-1 mt-1 border border-[#00D4B1]/50 text-[#00D4B1] rounded text-[11px] inline-flex items-center gap-1 cursor-pointer"
                    >
                      {copiedId === p.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedId === p.id ? 'Copied' : 'Copy Pass'}</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default ArenaXDemo;
