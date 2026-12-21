import React, { useState, useMemo } from 'react';
import {
  Scissors,
  Clock,
  Calendar,
  Star,
  Check,
  Copy,
  AlertCircle,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const SERVICES = [
  { id: 'signature-cut', name: 'Precision Cut & Blowout', cat: 'Hair', mins: 45, price: 1400 },
  { id: 'balayage-gloss', name: 'Botanical Gloss & Tone', cat: 'Hair', mins: 60, price: 2900 },
  { id: 'hot-towel-shave', name: 'Hot Towel Straight-Razor Shave', cat: 'Grooming', mins: 30, price: 850 },
  { id: 'beard-architect', name: 'Beard Sculpt & Cedar Oil Ritual', cat: 'Grooming', mins: 30, price: 750 },
  { id: 'barrier-facial', name: 'Oat & Niacinamide Barrier Facial', cat: 'Skin', mins: 45, price: 2400 },
  { id: 'lymphatic-lift', name: 'Gua Sha Sculpting Treatment', cat: 'Skin', mins: 30, price: 1850 },
  { id: 'abhyanga-back', name: 'Warm Vetiver Deep Back Melt', cat: 'Spa', mins: 60, price: 3200 },
  { id: 'scalp-steam', name: 'Rosemary Scalp Steam & Acupressure', cat: 'Spa', mins: 30, price: 1350 },
];

const STYLISTS = [
  { id: 'naina', name: 'Naina Kapoor', role: 'Creative Director', tags: ['Textured Cuts', 'Gloss'], rating: 4.95 },
  { id: 'kabir', name: 'Kabir Malhotra', role: 'Master Barber', tags: ['Skin Fades', 'Hot Shave'], rating: 4.92 },
  { id: 'meera', name: 'Meera Nair', role: 'Lead Dermal Therapist', tags: ['Barrier Care', 'Gua Sha'], rating: 4.98 },
  { id: 'dev', name: 'Devrath Singh', role: 'Ayurvedic Spa Specialist', tags: ['Deep Melt', 'Scalp Steam'], rating: 4.89 },
];

const START_SLOTS = ['10:00', '10:30', '11:00', '11:30', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00'];

function toMinutes(hhmm) {
  const [h, m] = String(hhmm).split(':').map(Number);
  return h * 60 + m;
}

function fromMinutes(totalMins) {
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

function getDefaultSalonDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function KoraStudioDemo() {
  const defaultDate = useMemo(getDefaultSalonDate, []);
  const [catFilter, setCatFilter] = useState('All');
  const [bundleIds, setBundleIds] = useDemoStorage('kora_bundle', ['signature-cut', 'scalp-steam']);
  const [stylistId, setStylistId] = useDemoStorage('kora_stylist', STYLISTS[0].id);
  const [date, setDate] = useDemoStorage('kora_date', defaultDate);
  const [startTime, setStartTime] = useDemoStorage('kora_time', '14:00');
  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [err, setErr] = useState('');

  const [appointments, setAppointments] = useDemoStorage('kora_bookings', () => [
    {
      id: 'KR-204',
      date: defaultDate,
      stylistId: 'naina',
      stylistName: 'Naina Kapoor',
      startTime: '11:00',
      endTime: '12:15',
      durationMins: 75,
      services: ['Precision Cut & Blowout', 'Rosemary Scalp Steam & Acupressure'],
      totalPrice: 2750,
      clientName: 'Sanya Bedi',
    },
  ]);
  const [rescheduleId, setRescheduleId] = useState(null);
  const [copiedId, setCopiedId] = useState('');

  const visibleServices = useMemo(() => {
    if (catFilter === 'All') return SERVICES;
    return SERVICES.filter((s) => s.cat === catFilter);
  }, [catFilter]);

  const bundleSummary = useMemo(() => {
    const items = bundleIds.map((id) => SERVICES.find((s) => s.id === id)).filter(Boolean);
    const totalMins = items.reduce((s, x) => s + x.mins, 0);
    const totalPrice = items.reduce((s, x) => s + x.price, 0);
    return { items, totalMins, totalPrice };
  }, [bundleIds]);

  const activeStylist = useMemo(
    () => STYLISTS.find((s) => s.id === stylistId) || STYLISTS[0],
    [stylistId]
  );

  // Conflict detector: checks overlapping intervals [start, start + totalMins) against existing bookings for same stylist + date
  const slotStatusMap = useMemo(() => {
    const duration = Math.max(30, bundleSummary.totalMins);
    const dayBookings = appointments.filter(
      (a) => a.date === date && a.stylistId === stylistId && a.id !== rescheduleId
    );
    const map = {};
    START_SLOTS.forEach((slot) => {
      const sMin = toMinutes(slot);
      const eMin = sMin + duration;
      const conflict = dayBookings.find((b) => {
        const bStart = toMinutes(b.startTime);
        const bEnd = toMinutes(b.endTime);
        return sMin < bEnd && bStart < eMin;
      });
      const pastClosing = eMin > 20 * 60 + 30;
      map[slot] = {
        blocked: Boolean(conflict) || pastClosing,
        reason: conflict ? `Overlaps ${conflict.startTime}–${conflict.endTime}` : pastClosing ? 'Past 20:30 close' : 'Open',
      };
    });
    return map;
  }, [appointments, date, stylistId, bundleSummary.totalMins, rescheduleId]);

  const endTimeComputed = useMemo(() => {
    if (!startTime || bundleSummary.totalMins <= 0) return '—';
    return fromMinutes(toMinutes(startTime) + bundleSummary.totalMins);
  }, [startTime, bundleSummary.totalMins]);

  const toggleService = (id) => {
    setBundleIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleConfirmSlot = (e) => {
    e.preventDefault();
    if (bundleSummary.items.length === 0) {
      setErr('Select at least one salon or spa service.');
      return;
    }
    if (!date) {
      setErr('Pick an appointment date.');
      return;
    }
    const status = slotStatusMap[startTime];
    if (!status || status.blocked) {
      setErr(`Selected slot ${startTime} (${bundleSummary.totalMins}m) conflicts or exceeds closing hours. Pick an open slot.`);
      return;
    }
    if (!rescheduleId && !clientName.trim()) {
      setErr('Enter your name for the reminder slip.');
      return;
    }

    setErr('');
    if (rescheduleId) {
      setAppointments((prev) =>
        prev.map((a) =>
          a.id === rescheduleId
            ? {
                ...a,
                date,
                stylistId: activeStylist.id,
                stylistName: activeStylist.name,
                startTime,
                endTime: endTimeComputed,
                durationMins: bundleSummary.totalMins,
                services: bundleSummary.items.map((x) => x.name),
                totalPrice: bundleSummary.totalPrice,
              }
            : a
        )
      );
      setRescheduleId(null);
      return;
    }

    const newAppt = {
      id: `KR-${Math.floor(300 + Math.random() * 699)}`,
      date,
      stylistId: activeStylist.id,
      stylistName: activeStylist.name,
      startTime,
      endTime: endTimeComputed,
      durationMins: bundleSummary.totalMins,
      services: bundleSummary.items.map((x) => x.name),
      totalPrice: bundleSummary.totalPrice,
      clientName: clientName.trim(),
      clientPhone: clientPhone.trim(),
    };
    setAppointments((prev) => [newAppt, ...prev]);
    setClientName('');
    setClientPhone('');
  };

  const handleCopyReminder = async (a) => {
    const txt = `KORA STUDIO — APPOINTMENT REMINDER\nRef: ${a.id}\nClient: ${a.clientName}\nStylist: ${a.stylistName}\nWhen: ${a.date} · ${a.startTime} – ${a.endTime} (${a.durationMins} mins)\nServices: ${a.services.join(' + ')}\nTotal: ₹${a.totalPrice.toLocaleString('en-IN')}`;
    const ok = await copyText(txt);
    if (ok) {
      setCopiedId(a.id);
      setTimeout(() => setCopiedId(''), 2000);
    }
  };

  return (
    <div
      className="demo-kora min-h-full w-full overflow-x-hidden pb-12"
      style={{
        backgroundColor: '#F7F1EB',
        color: '#2E1F2A',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Soft Editorial Wellness Header */}
      <header
        className="border-b px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: '#E2D4C8', backgroundColor: '#FBF7F3' }}
      >
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.26em]" style={{ color: '#6E8075' }}>
            Khan Market · Hair, Grooming &amp; Botanical Spa
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Kora Studio
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-3 py-1.5 rounded-full font-semibold" style={{ backgroundColor: '#E2B9A6', color: '#2E1F2A' }}>
            {bundleSummary.items.length} Services · {bundleSummary.totalMins} mins
          </span>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Multi-Service Bundle & Stylist Picker */}
        <div className="lg:col-span-7 space-y-6">
          <section className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold inline-flex items-center gap-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                <Scissors className="w-4 h-4 text-[#6E8075]" /> 1. Build Your Ritual Bundle
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {['All', 'Hair', 'Grooming', 'Skin', 'Spa'].map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCatFilter(cat)}
                    className="min-h-[36px] px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer"
                    style={{
                      backgroundColor: catFilter === cat ? '#2E1F2A' : '#FFFFFF',
                      color: catFilter === cat ? '#F7F1EB' : '#2E1F2A',
                      borderColor: '#D6C4B6',
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleServices.map((svc) => {
                const active = bundleIds.includes(svc.id);
                return (
                  <button
                    key={svc.id}
                    type="button"
                    onClick={() => toggleService(svc.id)}
                    className="p-3.5 rounded-2xl border text-left transition-all cursor-pointer flex flex-col justify-between gap-2"
                    style={{
                      backgroundColor: active ? '#2E1F2A' : '#FFFFFF',
                      color: active ? '#F7F1EB' : '#2E1F2A',
                      borderColor: active ? '#2E1F2A' : '#E2D4C8',
                    }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-mono uppercase tracking-wider" style={{ color: active ? '#E2B9A6' : '#6E8075' }}>
                          {svc.cat} · {svc.mins} mins
                        </span>
                        <div className="font-bold text-sm mt-0.5">{svc.name}</div>
                      </div>
                      {active && <Check className="w-4 h-4 text-[#E2B9A6] shrink-0" />}
                    </div>
                    <div className="text-xs font-mono font-bold">₹{svc.price.toLocaleString('en-IN')}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Stylist Picker */}
          <section className="space-y-3">
            <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
              2. Choose Your Specialist
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {STYLISTS.map((st) => {
                const active = st.id === stylistId;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setStylistId(st.id)}
                    className="p-3.5 rounded-2xl border text-left cursor-pointer transition-colors space-y-2"
                    style={{
                      backgroundColor: active ? '#EFE4DA' : '#FFFFFF',
                      borderColor: active ? '#2E1F2A' : '#E2D4C8',
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm">{st.name}</div>
                        <div className="text-[11px] opacity-70">{st.role}</div>
                      </div>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-bold bg-[#E2B9A6]/55">
                        <Star className="w-3 h-3 fill-current" /> {st.rating}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {st.tags.map((t) => (
                        <span key={t} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#6E8075]/15 text-[#2E1F2A]">
                          {t}
                        </span>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right: Conflict-Aware Scheduler & Saved Appointments */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-4 sm:p-5 rounded-2xl border bg-white space-y-4" style={{ borderColor: '#D6C4B6' }}>
            <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: '#E2D4C8' }}>
              <h3 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                {rescheduleId ? `Rescheduling ${rescheduleId}` : 'Conflict-Aware Scheduler'}
              </h3>
              {rescheduleId && (
                <button type="button" onClick={() => setRescheduleId(null)} className="text-xs underline cursor-pointer">
                  Cancel Edit
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-semibold flex items-center gap-1"><Calendar className="w-3.5 h-3.5 text-[#6E8075]" /> Date</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[42px] px-3 border rounded-xl bg-[#FBF7F3]"
                  style={{ borderColor: '#D6C4B6' }}
                />
              </label>
              <div className="p-2.5 rounded-xl bg-[#F7F1EB] border flex flex-col justify-center" style={{ borderColor: '#E2D4C8' }}>
                <span className="text-[10px] font-mono uppercase opacity-70">Auto-Computed Window</span>
                <strong className="text-xs font-mono">
                  {startTime} → {endTimeComputed} ({bundleSummary.totalMins}m)
                </strong>
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-semibold flex items-center justify-between">
                <span>Available Start Times ({activeStylist.name})</span>
                <span className="text-[10px] font-mono opacity-65">Checks {bundleSummary.totalMins}m overlap</span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-1.5">
                {START_SLOTS.map((slot) => {
                  const st = slotStatusMap[slot];
                  const active = startTime === slot;
                  return (
                    <button
                      key={slot}
                      type="button"
                      disabled={st.blocked}
                      onClick={() => setStartTime(slot)}
                      title={st.reason}
                      className="min-h-[38px] px-2 py-1 rounded-xl border text-xs font-mono font-bold cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed"
                      style={{
                        backgroundColor: st.blocked ? '#EFE6DE' : active ? '#2E1F2A' : '#FBF7F3',
                        color: st.blocked ? '#7C6D77' : active ? '#F7F1EB' : '#2E1F2A',
                        borderColor: active ? '#2E1F2A' : '#D6C4B6',
                        textDecoration: st.blocked ? 'line-through' : 'none',
                      }}
                    >
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#F7F1EB] space-y-1 text-xs">
              <div className="flex justify-between">
                <span>Bundle ({bundleSummary.items.length} services · {bundleSummary.totalMins} mins)</span>
                <span className="font-bold">₹{bundleSummary.totalPrice.toLocaleString('en-IN')}</span>
              </div>
              <div className="text-[11px] opacity-75">
                {bundleSummary.items.map((x) => x.name).join(' + ') || 'No services selected'}
              </div>
            </div>

            <form onSubmit={handleConfirmSlot} className="space-y-2.5 text-xs">
              {!rescheduleId && (
                <>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Client Full Name"
                    className="w-full min-h-[44px] px-3 border rounded-xl bg-[#FBF7F3]"
                    style={{ borderColor: '#D6C4B6' }}
                  />
                  <input
                    type="tel"
                    value={clientPhone}
                    onChange={(e) => setClientPhone(e.target.value)}
                    placeholder="Mobile for WhatsApp Reminder (optional)"
                    className="w-full min-h-[44px] px-3 border rounded-xl bg-[#FBF7F3]"
                    style={{ borderColor: '#D6C4B6' }}
                  />
                </>
              )}
              {err && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-900 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{err}</span>
                </div>
              )}
              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider cursor-pointer"
                style={{ backgroundColor: '#2E1F2A', color: '#F7F1EB' }}
              >
                {rescheduleId ? 'Save Rescheduled Slot' : `Book Ritual · ₹${bundleSummary.totalPrice.toLocaleString('en-IN')}`}
              </button>
            </form>
          </div>

          {/* Saved Appointments */}
          <div className="p-4 rounded-2xl border bg-white space-y-3" style={{ borderColor: '#D6C4B6' }}>
            <div className="text-xs font-mono uppercase tracking-wider flex items-center gap-1.5" style={{ color: '#6E8075' }}>
              <Clock className="w-3.5 h-3.5" /> Scheduled Appointments ({appointments.length})
            </div>
            {appointments.length === 0 ? (
              <p className="text-xs opacity-65">No appointments booked yet.</p>
            ) : (
              <div className="space-y-2.5">
                {appointments.map((a) => (
                  <div key={a.id} className="p-3 rounded-xl border bg-[#FBF7F3] text-xs space-y-1.5" style={{ borderColor: '#E2D4C8' }}>
                    <div className="flex items-center justify-between font-bold">
                      <span>{a.id} · {a.clientName}</span>
                      <span>₹{a.totalPrice.toLocaleString('en-IN')}</span>
                    </div>
                    <div className="opacity-80">{a.stylistName} · {a.date} · {a.startTime}–{a.endTime}</div>
                    <div className="text-[11px] opacity-70">{a.services.join(', ')}</div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopyReminder(a)}
                        className="min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: '#2E1F2A' }}
                      >
                        {copiedId === a.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedId === a.id ? 'Copied' : 'Reminder Slip'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRescheduleId(a.id);
                          setDate(a.date);
                          setStylistId(a.stylistId);
                        }}
                        className="min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: '#6E8075', color: '#2E1F2A' }}
                      >
                        <RefreshCw className="w-3 h-3" /> Reschedule
                      </button>
                      <button
                        type="button"
                        onClick={() => setAppointments((prev) => prev.filter((item) => item.id !== a.id))}
                        className="min-h-[34px] px-2.5 py-1 rounded-full border border-rose-300 text-rose-800 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer ml-auto"
                      >
                        <Trash2 className="w-3 h-3" /> Cancel
                      </button>
                    </div>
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

export default KoraStudioDemo;
