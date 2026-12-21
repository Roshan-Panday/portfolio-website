import React, { useState, useMemo } from 'react';
import {
  Wine,
  Utensils,
  Calendar,
  Clock,
  Users,
  Check,
  Copy,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const MENU_DATA = {
  veg: [
    { course: 'I', title: 'Charred Heirloom Carrot Tartlet', detail: 'Smoked curd, black sesame tuile, marigold oil', allergens: ['Dairy', 'Gluten'] },
    { course: 'II', title: 'Morel & Chestnut Consommé', detail: 'Kashmiri wild morel, roasted chestnut dashi', allergens: [] },
    { course: 'III', title: 'Truffle Malai Agnolotti', detail: 'Hand-rolled pasta, aged cheddar emulsion', allergens: ['Dairy', 'Gluten'] },
    { course: 'IV', title: 'Smoked Aubergine Mille-Feuille', detail: 'Tamarind glaze, toasted pine nut dukkah', allergens: ['Nuts'] },
    { course: 'V', title: 'Dark Jaggery & Fig Sorbet', detail: 'Palate cleanser with basil seed crisp', allergens: [] },
    { course: 'VI', title: 'Celeriac Steak & Pepper Jus', detail: 'Tellicherry reduction, crispy parsnip', allergens: ['Dairy'] },
    { course: 'VII', title: '72% Malabar Cacao & Espresso', detail: 'Salted buckwheat praline, warm hazelnut mousse', allergens: ['Dairy', 'Nuts'] },
  ],
  nonveg: [
    { course: 'I', title: 'Konkan Crab & Pomelo', detail: 'Pickled green mango, crispy tapioca shell', allergens: ['Shellfish'] },
    { course: 'II', title: 'Duck Consommé & Star Anise', detail: 'Slow-clarified broth, cured duck ham', allergens: [] },
    { course: 'III', title: 'Pan-Seared Scallop & Kokum', detail: 'Cauliflower velouté, charred leek oil', allergens: ['Shellfish', 'Dairy'] },
    { course: 'IV', title: 'Truffle Malai Agnolotti', detail: 'Hand-rolled pasta, aged cheddar emulsion', allergens: ['Dairy', 'Gluten'] },
    { course: 'V', title: 'Blood Orange & Campari Granita', detail: 'Chilled palate cleanser', allergens: [] },
    { course: 'VI', title: 'Dry-Aged Lamb Saddle', detail: 'Black garlic jus, smoked bone marrow mash', allergens: ['Dairy'] },
    { course: 'VII', title: '72% Malabar Cacao & Espresso', detail: 'Salted buckwheat praline, warm hazelnut mousse', allergens: ['Dairy', 'Nuts'] },
  ],
};

const TABLES = [
  { id: 'T1', label: "Chef's Counter #1", zone: "Chef's Counter", seats: 2, x: 24, y: 24, w: 68, h: 32 },
  { id: 'T2', label: "Chef's Counter #2", zone: "Chef's Counter", seats: 2, x: 102, y: 24, w: 68, h: 32 },
  { id: 'T3', label: 'Window Alcove A', zone: 'Window Alcove', seats: 4, x: 24, y: 76, w: 68, h: 42 },
  { id: 'T4', label: 'Window Alcove B', zone: 'Window Alcove', seats: 4, x: 24, y: 132, w: 68, h: 42 },
  { id: 'T5', label: 'Courtyard Terrace', zone: 'Courtyard Terrace', seats: 6, x: 120, y: 78, w: 84, h: 44 },
  { id: 'T6', label: 'Oxblood Private Booth', zone: 'Private Booth', seats: 8, x: 120, y: 134, w: 84, h: 44 },
];

const TIME_SLOTS = ['18:30', '19:30', '20:30', '21:30'];

function getDefaultNoirDate() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().slice(0, 10);
}

export function NoirTableDemo() {
  const defaultDate = useMemo(getDefaultNoirDate, []);
  const [courseCount, setCourseCount] = useDemoStorage('noir_courses', 7); // 5 | 7
  const [dietMode, setDietMode] = useDemoStorage('noir_diet', 'nonveg'); // 'veg' | 'nonveg'
  const [winePairing, setWinePairing] = useDemoStorage('noir_wine', true);

  const [date, setDate] = useDemoStorage('noir_date', defaultDate);
  const [timeSlot, setTimeSlot] = useDemoStorage('noir_time', '20:30');
  const [partySize, setPartySize] = useDemoStorage('noir_party', 4);
  const [selectedTableId, setSelectedTableId] = useDemoStorage('noir_table', 'T3');

  const [occasion, setOccasion] = useState('Quiet Evening');
  const [dietaryNote, setDietaryNote] = useState('');
  const [guestName, setGuestName] = useState('');
  const [formErr, setFormErr] = useState('');

  const [reservations, setReservations] = useDemoStorage('noir_reservations', () => [
    {
      code: 'NT-4092',
      date: defaultDate,
      timeSlot: '20:30',
      tableId: 'T1',
      tableLabel: "Chef's Counter #1",
      partySize: 2,
      guestName: 'A. Sengupta',
      courseCount: 7,
      dietMode: 'nonveg',
      winePairing: true,
      occasion: 'Anniversary',
      totalINR: 15800,
    },
  ]);
  const [copiedCode, setCopiedCode] = useState('');

  const visibleCourses = useMemo(() => {
    const list = MENU_DATA[dietMode] || MENU_DATA.nonveg;
    return courseCount === 5 ? list.slice(0, 5) : list;
  }, [dietMode, courseCount]);

  const pricePerGuest = useMemo(() => {
    const base = courseCount === 7 ? 5400 : 4100;
    const pairing = winePairing ? (courseCount === 7 ? 2800 : 2100) : 0;
    return base + pairing;
  }, [courseCount, winePairing]);

  const reservedTableIdsForSlot = useMemo(() => {
    return new Set(
      reservations
        .filter((r) => r.date === date && r.timeSlot === timeSlot)
        .map((r) => r.tableId)
    );
  }, [reservations, date, timeSlot]);

  const activeTable = useMemo(
    () => TABLES.find((t) => t.id === selectedTableId) || TABLES[0],
    [selectedTableId]
  );

  const isTableTaken = reservedTableIdsForSlot.has(activeTable.id);
  const capacityMismatch = partySize > activeTable.seats;

  const handleConfirmTable = (e) => {
    e.preventDefault();
    if (!date) {
      setFormErr('Select a dining date.');
      return;
    }
    if (isTableTaken) {
      setFormErr(`${activeTable.label} is already reserved at ${timeSlot} on ${date}. Select another table or time slot.`);
      return;
    }
    if (capacityMismatch) {
      setFormErr(`${activeTable.label} seats up to ${activeTable.seats} guests. Choose a larger table or adjust party size.`);
      return;
    }
    if (!guestName.trim()) {
      setFormErr('Enter your full name for the maître d’ ledger.');
      return;
    }

    setFormErr('');
    const code = `NT-${Math.floor(1000 + Math.random() * 9000)}`;
    setReservations((prev) => [
      {
        code,
        date,
        timeSlot,
        tableId: activeTable.id,
        tableLabel: activeTable.label,
        partySize,
        guestName: guestName.trim(),
        courseCount,
        dietMode,
        winePairing,
        occasion,
        dietaryNote: dietaryNote.trim(),
        totalINR: pricePerGuest * partySize,
      },
      ...prev,
    ]);
    setGuestName('');
    setDietaryNote('');
  };

  const handleCopyPass = async (r) => {
    const text = `NOIR TABLE — RESERVATION PASS\nCode: ${r.code}\nGuest: ${r.guestName} (${r.partySize} guests)\nTable: ${r.tableLabel}\nWhen: ${r.date} at ${r.timeSlot}\nMenu: ${r.courseCount}-Course ${r.dietMode === 'veg' ? 'Vegetarian' : 'Omnivore'}${r.winePairing ? ' + Wine Pairing' : ''}\nTotal: ₹${r.totalINR.toLocaleString('en-IN')}`;
    const ok = await copyText(text);
    if (ok) {
      setCopiedCode(r.code);
      setTimeout(() => setCopiedCode(''), 2000);
    }
  };

  return (
    <div
      className="demo-noir min-h-full w-full overflow-x-hidden pb-12"
      style={{
        backgroundColor: '#141210',
        color: '#ECE5D8',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Restrained Classic Hospitality Header */}
      <header
        className="border-b px-4 sm:px-8 py-5 flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: 'rgba(198, 164, 100, 0.28)', backgroundColor: '#191613' }}
      >
        <div>
          <div className="text-[10px] font-mono uppercase tracking-[0.28em]" style={{ color: '#C6A464' }}>
            Kala Ghoda · Mumbai · 28 Covers Nightly
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Noir Table
          </h1>
        </div>

        <div className="text-right text-xs font-mono" style={{ color: '#C6A464' }}>
          <div>Tasting Service · 18:30 – 23:00</div>
          <div className="opacity-75">₹{pricePerGuest.toLocaleString('en-IN')} per guest</div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Tasting Menu Explorer */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 sm:p-5 border space-y-4" style={{ borderColor: 'rgba(198, 164, 100, 0.3)', backgroundColor: '#191613' }}>
            <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'rgba(198, 164, 100, 0.22)' }}>
              <h2 className="text-xl font-bold inline-flex items-center gap-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                <Utensils className="w-4 h-4 text-[#C6A464]" /> Tasting Menu
              </h2>
              <span className="text-xs font-mono" style={{ color: '#C6A464' }}>
                ₹{pricePerGuest.toLocaleString('en-IN')} / guest
              </span>
            </div>

            {/* Menu Toggles */}
            <div className="flex flex-wrap gap-2 text-xs">
              <div className="inline-flex border" style={{ borderColor: '#C6A464' }}>
                {[5, 7].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCourseCount(c)}
                    className="min-h-[38px] px-3 py-1 font-mono font-bold cursor-pointer"
                    style={{
                      backgroundColor: courseCount === c ? '#C6A464' : 'transparent',
                      color: courseCount === c ? '#141210' : '#ECE5D8',
                    }}
                  >
                    {c}-Course
                  </button>
                ))}
              </div>

              <div className="inline-flex border" style={{ borderColor: '#6E2424' }}>
                {[
                  { id: 'nonveg', label: 'Omnivore' },
                  { id: 'veg', label: 'Vegetarian' },
                ].map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDietMode(d.id)}
                    className="min-h-[38px] px-3 py-1 font-mono font-bold cursor-pointer"
                    style={{
                      backgroundColor: dietMode === d.id ? '#6E2424' : 'transparent',
                      color: '#ECE5D8',
                    }}
                  >
                    {d.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setWinePairing((w) => !w)}
                className="min-h-[38px] px-3 py-1 border font-mono font-bold inline-flex items-center gap-1.5 cursor-pointer"
                style={{
                  borderColor: winePairing ? '#C6A464' : 'rgba(236, 229, 216, 0.25)',
                  backgroundColor: winePairing ? 'rgba(198, 164, 100, 0.16)' : 'transparent',
                  color: winePairing ? '#C6A464' : '#ECE5D8',
                }}
              >
                <Wine className="w-3.5 h-3.5" />
                <span>Sommelier Pairing {winePairing ? '✓' : '+'}</span>
              </button>
            </div>

            {/* Courses List */}
            <div className="divide-y" style={{ borderColor: 'rgba(236, 229, 216, 0.1)' }}>
              {visibleCourses.map((c) => (
                <div key={c.course} className="py-3 flex items-start justify-between gap-3">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono" style={{ color: '#C6A464' }}>{c.course}</span>
                      <span className="font-semibold text-sm" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                        {c.title}
                      </span>
                    </div>
                    <p className="text-xs opacity-70">{c.detail}</p>
                  </div>
                  <div className="flex flex-wrap gap-1 justify-end shrink-0">
                    {c.allergens.map((a) => (
                      <span
                        key={a}
                        className="px-1.5 py-0.5 text-[9.5px] font-mono border"
                        style={{ borderColor: 'rgba(198, 164, 100, 0.3)', color: '#C6A464' }}
                      >
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Interactive Floor Map & Anti-Double-Booking Reservation Engine */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 sm:p-5 border space-y-4" style={{ borderColor: 'rgba(198, 164, 100, 0.3)', backgroundColor: '#191613' }}>
            <h2 className="text-xl font-bold border-b pb-2.5" style={{ fontFamily: "'Playfair Display', Georgia, serif", borderColor: 'rgba(198, 164, 100, 0.22)' }}>
              Floor &amp; Seating Reservation
            </h2>

            {/* Date, Time & Party Size */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-mono text-[10.5px] opacity-75 flex items-center gap-1"><Calendar className="w-3 h-3" /> Date</span>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full min-h-[42px] px-2.5 py-1.5 border bg-[#141210] text-[#ECE5D8]"
                  style={{ borderColor: 'rgba(198, 164, 100, 0.35)' }}
                />
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10.5px] opacity-75 flex items-center gap-1"><Clock className="w-3 h-3" /> Seating</span>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full min-h-[42px] px-2.5 py-1.5 border bg-[#141210] text-[#ECE5D8]"
                  style={{ borderColor: 'rgba(198, 164, 100, 0.35)' }}
                >
                  {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </label>

              <label className="space-y-1">
                <span className="font-mono text-[10.5px] opacity-75 flex items-center gap-1"><Users className="w-3 h-3" /> Party Size</span>
                <select
                  value={partySize}
                  onChange={(e) => setPartySize(Number(e.target.value))}
                  className="w-full min-h-[42px] px-2.5 py-1.5 border bg-[#141210] text-[#ECE5D8]"
                  style={{ borderColor: 'rgba(198, 164, 100, 0.35)' }}
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} Guest{n > 1 ? 's' : ''}</option>)}
                </select>
              </label>
            </div>

            {/* Interactive SVG Architectural Dining Floor Map */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono">
                <span style={{ color: '#C6A464' }}>Click Table on Floor Plan ({date} · {timeSlot})</span>
                <div className="flex items-center gap-2.5 text-[10px]">
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 inline-block bg-[#6E2424] border border-[#C6A464]" /> Selected</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 inline-block bg-[#26211D] border border-[#C6A464]/50" /> Open</span>
                  <span className="inline-flex items-center gap-1"><span className="w-2.5 h-2.5 inline-block bg-[#2D2926] opacity-40" /> Booked</span>
                </div>
              </div>

              <svg viewBox="0 0 230 198" className="w-full h-52 border bg-[#141210]" style={{ borderColor: 'rgba(198, 164, 100, 0.3)' }}>
                {/* Open Kitchen Label */}
                <rect x="24" y="6" width="146" height="12" fill="#211C18" stroke="#C6A464" strokeOpacity="0.35" strokeWidth="0.8" />
                <text x="97" y="14.5" textAnchor="middle" fontSize="6.5" fill="#C6A464" fontFamily="monospace">OPEN PASS KITCHEN</text>

                {TABLES.map((tbl) => {
                  const taken = reservedTableIdsForSlot.has(tbl.id);
                  const selected = tbl.id === selectedTableId;
                  return (
                    <g
                      key={tbl.id}
                      onClick={() => setSelectedTableId(tbl.id)}
                      className={taken ? 'cursor-not-allowed opacity-45' : 'cursor-pointer'}
                    >
                      <rect
                        x={tbl.x}
                        y={tbl.y}
                        width={tbl.w}
                        height={tbl.h}
                        rx="3"
                        fill={taken ? '#2B2724' : selected ? '#6E2424' : '#211C18'}
                        stroke={selected ? '#C6A464' : 'rgba(198, 164, 100, 0.45)'}
                        strokeWidth={selected ? '1.8' : '1'}
                      />
                      <text x={tbl.x + tbl.w / 2} y={tbl.y + tbl.h / 2 - 2} textAnchor="middle" fontSize="7" fontWeight="bold" fill="#ECE5D8">
                        {tbl.zone}
                      </text>
                      <text x={tbl.x + tbl.w / 2} y={tbl.y + tbl.h / 2 + 8} textAnchor="middle" fontSize="6.5" fill="#C6A464" fontFamily="monospace">
                        {taken ? 'RESERVED' : `${tbl.id} · ${tbl.seats} seats`}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {(isTableTaken || capacityMismatch) && (
              <div className="p-2.5 border text-xs flex items-center gap-2 bg-[#6E2424]/30 border-[#6E2424] text-[#F5D0D0]">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>
                  {isTableTaken
                    ? `${activeTable.label} is already reserved at ${timeSlot}. Choose another table.`
                    : `${activeTable.label} seats up to ${activeTable.seats} guests (party size is ${partySize}).`}
                </span>
              </div>
            )}

            <form onSubmit={handleConfirmTable} className="space-y-2.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="Guest Full Name"
                  className="min-h-[44px] px-3 py-2 border bg-[#141210] text-[#ECE5D8]"
                  style={{ borderColor: 'rgba(198, 164, 100, 0.35)' }}
                />
                <select
                  value={occasion}
                  onChange={(e) => setOccasion(e.target.value)}
                  className="min-h-[44px] px-3 py-2 border bg-[#141210] text-[#ECE5D8]"
                  style={{ borderColor: 'rgba(198, 164, 100, 0.35)' }}
                >
                  {['Quiet Evening', 'Anniversary', 'Birthday', 'Business Dinner'].map((o) => (
                    <option key={o}>{o}</option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                value={dietaryNote}
                onChange={(e) => setDietaryNote(e.target.value)}
                placeholder="Allergies or cellar preferences (optional)"
                className="w-full min-h-[44px] px-3 py-2 border bg-[#141210] text-[#ECE5D8]"
                style={{ borderColor: 'rgba(198, 164, 100, 0.35)' }}
              />
              {formErr && <p className="text-xs text-[#F5A9A9]">{formErr}</p>}

              <div className="flex items-center justify-between pt-1 text-xs font-mono">
                <span>Estimated Table Bill ({partySize} × ₹{pricePerGuest.toLocaleString('en-IN')})</span>
                <strong style={{ color: '#C6A464' }}>₹{(pricePerGuest * partySize).toLocaleString('en-IN')}</strong>
              </div>

              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 font-mono font-bold text-xs uppercase tracking-widest cursor-pointer"
                style={{ backgroundColor: '#C6A464', color: '#141210' }}
              >
                Reserve {activeTable.label} · {timeSlot}
              </button>
            </form>
          </div>

          {/* Persisted Reservations List with Cancel & Copy */}
          <div className="p-4 border space-y-3" style={{ borderColor: 'rgba(198, 164, 100, 0.3)', backgroundColor: '#191613' }}>
            <div className="text-xs font-mono uppercase tracking-wider" style={{ color: '#C6A464' }}>
              Active Table Ledger ({reservations.length})
            </div>
            {reservations.length === 0 ? (
              <p className="text-xs opacity-65">No table reservations recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {reservations.map((r) => (
                  <div key={r.code} className="p-3 border bg-[#141210] text-xs space-y-1.5" style={{ borderColor: 'rgba(198, 164, 100, 0.25)' }}>
                    <div className="flex items-center justify-between font-mono">
                      <span className="font-bold" style={{ color: '#C6A464' }}>{r.code} · {r.tableId}</span>
                      <span>₹{r.totalINR.toLocaleString('en-IN')}</span>
                    </div>
                    <div><strong>{r.guestName}</strong> · {r.tableLabel} ({r.partySize} guests)</div>
                    <div className="opacity-75">{r.date} at {r.timeSlot} · {r.courseCount}-Course · {r.occasion}</div>
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => handleCopyPass(r)}
                        className="min-h-[36px] px-2.5 py-1 border text-[11px] font-mono inline-flex items-center gap-1 cursor-pointer"
                        style={{ borderColor: '#C6A464', color: '#C6A464' }}
                      >
                        {copiedCode === r.code ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedCode === r.code ? 'Copied' : 'Copy Pass'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setReservations((prev) => prev.filter((item) => item.code !== r.code))}
                        className="min-h-[36px] px-2.5 py-1 border border-[#6E2424] text-[#F5A9A9] text-[11px] font-mono inline-flex items-center gap-1 cursor-pointer ml-auto"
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

export default NoirTableDemo;
