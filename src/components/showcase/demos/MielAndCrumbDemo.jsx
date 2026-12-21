import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  X,
  Check,
  Copy,
  Printer,
  Sparkles,
  Clock,
  Tag,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const DAILY_BAKES = [
  { id: 'croissant-beurre', name: 'AOP Cultured Butter Croissant', category: 'Croissants', priceINR: 240, dietary: ['Eggless'], note: '27-layer Normandy-style lamination, honeycomb crumb.' },
  { id: 'pain-suisse', name: 'Dark Valrhona Pain Suisse', category: 'Croissants', priceINR: 310, dietary: [], note: 'Vanilla custard ribbon with 70% dark chocolate batons.' },
  { id: 'country-levain', name: '36-Hour Country Sourdough', category: 'Sourdoughs', priceINR: 380, dietary: ['Eggless', 'Vegan', 'Nut-Free'], note: 'Stone-milled Khapli + organic wheat, blistered crust.' },
  { id: 'rosemary-focaccia', name: 'Sea-Salt & Confit Garlic Focaccia', category: 'Sourdoughs', priceINR: 340, dietary: ['Eggless', 'Vegan', 'Nut-Free'], note: 'Cold-fermented olive oil slab with flaky Maldon salt.' },
  { id: 'fig-frangipane', name: 'Black Fig & Almond Tart', category: 'Tarts', priceINR: 390, dietary: ['Eggless'], note: 'Toasted almond cream baked inside crisp pate sucrée.' },
  { id: 'pistachio-berry', name: 'Berry & Pistachio Paris-Brest', category: 'Tarts', priceINR: 420, dietary: [], note: 'Roasted Iranian pistachio mousseline & macerated strawberries.' },
  { id: 'morning-box', name: 'Box of 4 Morning Viennoiserie', category: 'Boxes', priceINR: 980, dietary: ['Eggless', 'Nut-Free'], note: '2 butter croissants, 1 pain au chocolat, 1 cinnamon morning bun.' },
  { id: 'vegan-tasting', name: 'Vegan Bakery Tasting Box', category: 'Boxes', priceINR: 1120, dietary: ['Eggless', 'Vegan', 'Nut-Free'], note: 'Country boule, oat-butter brioche bun, and berry galette.' },
];

const FROSTINGS = [
  { id: 'buttercream', label: 'Swiss Buttercream', color: '#F7EAD9' },
  { id: 'berry', label: 'Raspberry Cream', color: '#D96B84' },
  { id: 'cocoa', label: 'Cocoa Ganache', color: '#4A2C22' },
  { id: 'matcha', label: 'Uji Matcha', color: '#8FA889' },
];

const SLOTS = [
  { id: 'today-11', day: 'Today', window: '11:00 – 13:00', status: 'cutoff', note: 'Batch closed' },
  { id: 'today-16', day: 'Today', window: '16:00 – 18:30', status: 'low', note: '3 slots left' },
  { id: 'today-19', day: 'Today', window: '19:00 – 21:00', status: 'open', note: 'Available' },
  { id: 'tmrw-10', day: 'Tomorrow', window: '10:00 – 12:30', status: 'open', note: 'Morning bake' },
  { id: 'tmrw-16', day: 'Tomorrow', window: '16:00 – 18:30', status: 'open', note: 'Available' },
];

function CakeDiagramSVG({ shape, tier, frostingColor, topper, inscription }) {
  const cleanText = (inscription || '').trim().slice(0, 26);
  return (
    <svg viewBox="0 0 260 180" className="w-full h-44 rounded-xl border border-dashed border-[#B83B5E]/45 bg-[#FFFDF9]" aria-label="Live custom cake preview">
      {/* Cake Stand */}
      <ellipse cx="130" cy="154" rx="84" ry="10" fill="#E8DAC6" stroke="#332018" strokeWidth="1.3" />
      <rect x="122" y="154" width="16" height="14" fill="#D4C0A5" />
      <ellipse cx="130" cy="170" rx="34" ry="5" fill="#D4C0A5" />

      {/* Bottom Tier */}
      {shape === 'Heart' ? (
        <path
          d="M130 148 C74 128 54 96 68 74 C80 56 108 60 130 82 C152 60 180 56 192 74 C206 96 186 128 130 148 Z"
          fill={frostingColor}
          stroke="#332018"
          strokeWidth="1.8"
        />
      ) : shape === 'Square' ? (
        <rect x="58" y="88" width="144" height="58" rx="4" fill={frostingColor} stroke="#332018" strokeWidth="1.8" />
      ) : (
        <rect x="58" y="88" width="144" height="58" rx="18" fill={frostingColor} stroke="#332018" strokeWidth="1.8" />
      )}

      {/* Optional Second Tier */}
      {tier === 'Two Tier' && shape !== 'Heart' && (
        <rect
          x="84"
          y="48"
          width="92"
          height="42"
          rx={shape === 'Square' ? '4' : '14'}
          fill={frostingColor}
          stroke="#332018"
          strokeWidth="1.8"
        />
      )}

      {/* Piped Scallop Accent */}
      {shape !== 'Heart' && (
        <path
          d="M62 96 Q78 106 94 96 Q110 106 126 96 Q142 106 158 96 Q174 106 190 96"
          fill="none"
          stroke="#B83B5E"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      )}

      {/* Toppers */}
      {topper === 'Fresh Berries' && (
        <g>
          <circle cx="116" cy={tier === 'Two Tier' && shape !== 'Heart' ? 42 : 82} r="6" fill="#B83B5E" />
          <circle cx="130" cy={tier === 'Two Tier' && shape !== 'Heart' ? 39 : 79} r="7" fill="#9E2A4B" />
          <circle cx="144" cy={tier === 'Two Tier' && shape !== 'Heart' ? 43 : 83} r="5.5" fill="#738C78" />
        </g>
      )}
      {topper === 'Dried Botanicals' && (
        <g stroke="#738C78" strokeWidth="2" fill="none">
          <path d={`M130 ${tier === 'Two Tier' && shape !== 'Heart' ? 48 : 88} Q118 28 106 24`} />
          <path d={`M130 ${tier === 'Two Tier' && shape !== 'Heart' ? 48 : 88} Q142 26 152 22`} />
          <circle cx="106" cy="24" r="3" fill="#B83B5E" stroke="none" />
          <circle cx="152" cy="22" r="3" fill="#B83B5E" stroke="none" />
        </g>
      )}
      {topper === 'Gold Acrylic' && (
        <text
          x="130"
          y={tier === 'Two Tier' && shape !== 'Heart' ? 36 : 74}
          textAnchor="middle"
          fontSize="11"
          fontStyle="italic"
          fontWeight="bold"
          fill="#B08D57"
          fontFamily="Georgia, serif"
        >
          atelier celebration
        </text>
      )}

      {/* Live Piped Inscription */}
      <text
        x="130"
        y={shape === 'Heart' ? 112 : 124}
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={frostingColor === '#4A2C22' ? '#FFF8EE' : '#332018'}
        fontFamily="'Playfair Display', Georgia, serif"
      >
        {cleanText || 'Happy Birthday'}
      </text>
    </svg>
  );
}

export function MielAndCrumbDemo() {
  const [catFilter, setCatFilter] = useState('All');
  const [dietFilter, setDietFilter] = useState('All');
  const [cart, setCart] = useDemoStorage('miel_cart', [
    { key: 'croissant-beurre', name: 'AOP Cultured Butter Croissant', priceINR: 240, qty: 2, meta: 'Daily Bake' },
  ]);
  const [cartOpen, setCartOpen] = useState(false);

  // Custom Cake State
  const [cakeWeight, setCakeWeight] = useState('1 kg');
  const [cakeShape, setCakeShape] = useState('Round');
  const [cakeTier, setCakeTier] = useState('Single Tier');
  const [cakeSponge, setCakeSponge] = useState('Vanilla Bean');
  const [cakeFilling, setCakeFilling] = useState('Strawberry Compote');
  const [cakeFrosting, setCakeFrosting] = useState(FROSTINGS[0].id);
  const [cakeTopper, setCakeTopper] = useState('Fresh Berries');
  const [cakeText, setCakeText] = useState('Bon Anniversaire!');

  // Delivery/Pickup Slot & Checkout
  const [fulfillment, setFulfillment] = useDemoStorage('miel_fulfillment', 'Pickup');
  const [selectedSlotId, setSelectedSlotId] = useDemoStorage('miel_slot', 'today-16');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useDemoStorage('miel_promo', '');
  const [promoMsg, setPromoMsg] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [checkoutErr, setCheckoutErr] = useState('');
  const [tickets, setTickets] = useDemoStorage('miel_tickets', []);
  const [copiedTicket, setCopiedTicket] = useState('');

  const filteredBakes = useMemo(() => {
    return DAILY_BAKES.filter((b) => {
      if (catFilter !== 'All' && b.category !== catFilter) return false;
      if (dietFilter !== 'All' && !b.dietary.includes(dietFilter)) return false;
      return true;
    });
  }, [catFilter, dietFilter]);

  const cakePriceINR = useMemo(() => {
    const weightMap = { '0.5 kg': 1150, '1 kg': 1950, '1.5 kg': 2750, '2 kg': 3500 };
    const base = weightMap[cakeWeight] || 1950;
    const tierAdd = cakeTier === 'Two Tier' ? 650 : 0;
    const topperAdd = cakeTopper === 'None' ? 0 : 220;
    return base + tierAdd + topperAdd;
  }, [cakeWeight, cakeTier, cakeTopper]);

  const activeFrostingObj = FROSTINGS.find((f) => f.id === cakeFrosting) || FROSTINGS[0];

  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((x) => x.key === item.key);
      if (existing) {
        return prev.map((x) => (x.key === item.key ? { ...x, qty: x.qty + 1 } : x));
      }
      return [...prev, { ...item, qty: 1 }];
    });
  };

  const handleAddCustomCake = () => {
    const key = `cake-${cakeWeight}-${cakeShape}-${cakeTier}-${cakeFrosting}-${Date.now()}`;
    addToCart({
      key,
      name: `Custom ${cakeWeight} ${cakeSponge} Cake`,
      priceINR: cakePriceINR,
      meta: `${cakeShape} · ${cakeTier} · ${cakeFilling} · "${cakeText.trim() || 'No text'}"`,
    });
    setCartOpen(true);
  };

  const updateQty = (key, delta) => {
    setCart((prev) =>
      prev
        .map((x) => (x.key === key ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0)
    );
  };

  const totals = useMemo(() => {
    const subtotal = cart.reduce((s, x) => s + x.priceINR * x.qty, 0);
    const discount = appliedPromo === 'BAKE15' ? Math.round(subtotal * 0.15) : 0;
    const deliveryFee = fulfillment === 'Local Delivery' && subtotal > 0 ? 120 : 0;
    const total = Math.max(0, subtotal - discount + deliveryFee);
    const count = cart.reduce((s, x) => s + x.qty, 0);
    return { subtotal, discount, deliveryFee, total, count };
  }, [cart, appliedPromo, fulfillment]);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code !== 'BAKE15') {
      setPromoMsg('Try code BAKE15 for 15% off your pastry box.');
      return;
    }
    setPromoMsg('');
    setAppliedPromo('BAKE15');
    setPromoInput('');
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setCheckoutErr('Your pastry box is empty. Add bakes or a custom cake first.');
      return;
    }
    const slotObj = SLOTS.find((s) => s.id === selectedSlotId);
    if (!slotObj || slotObj.status === 'cutoff') {
      setCheckoutErr('Selected time slot is past cutoff. Choose an open window.');
      return;
    }
    if (!customerName.trim()) {
      setCheckoutErr('Enter your name for the bakery order ticket.');
      return;
    }
    setCheckoutErr('');
    const ticketId = `MC-${Math.floor(1000 + Math.random() * 9000)}`;
    const newTicket = {
      id: ticketId,
      customer: customerName.trim(),
      fulfillment,
      slot: `${slotObj.day} ${slotObj.window}`,
      items: cart,
      totalINR: totals.total,
    };
    setTickets((prev) => [newTicket, ...prev]);
    setCart([]);
    setCustomerName('');
  };

  const formatTicketText = (t) =>
    [
      `MIEL & CRUMB PATISSERIE — ORDER TICKET`,
      `Ticket: ${t.id} | ${t.customer}`,
      `${t.fulfillment} Window: ${t.slot}`,
      `Items:\n${t.items.map((i) => `- ${i.qty}x ${i.name} (₹${i.priceINR * i.qty})`).join('\n')}`,
      `Total: ₹${t.totalINR.toLocaleString('en-IN')}`,
    ].join('\n');

  const handleCopyTicket = async (t) => {
    const ok = await copyText(formatTicketText(t));
    if (ok) {
      setCopiedTicket(t.id);
      setTimeout(() => setCopiedTicket(''), 2000);
    }
  };

  const latestTicket = tickets[0] || null;

  return (
    <div
      className="demo-miel min-h-full w-full overflow-x-hidden relative pb-12"
      style={{
        backgroundColor: '#FFF8EE',
        color: '#332018',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Warm French Editorial Header */}
      <header
        className="border-b border-dashed px-4 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3"
        style={{ borderColor: '#B83B5E', backgroundColor: '#FFFDF8' }}
      >
        <div className="min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-[0.24em]" style={{ color: '#738C78' }}>
            Bandra West · Sourdough &amp; Viennoiserie
          </div>
          <h1 className="text-xl sm:text-2xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
            Miel &amp; Crumb
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="min-h-[44px] px-4 py-2 rounded-full font-semibold text-xs inline-flex items-center gap-2 cursor-pointer shadow-sm"
          style={{ backgroundColor: '#332018', color: '#FFF8EE' }}
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Pastry Box ({totals.count})</span>
          <span className="px-2 py-0.5 rounded-full text-[10px]" style={{ backgroundColor: '#B83B5E' }}>
            ₹{totals.total.toLocaleString('en-IN')}
          </span>
        </button>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 space-y-8">
        {/* Daily Bake Counter */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-end justify-between gap-3 border-b border-dashed pb-3" style={{ borderColor: '#D8C5B4' }}>
            <div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Daily Bake Counter
              </h2>
              <p className="text-xs opacity-75">Small-batch morning &amp; afternoon bakes from Bandra oven.</p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['All', 'Croissants', 'Sourdoughs', 'Tarts', 'Boxes'].map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className="min-h-[38px] px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer"
                  style={{
                    backgroundColor: catFilter === cat ? '#332018' : '#FFFFFF',
                    color: catFilter === cat ? '#FFF8EE' : '#332018',
                    borderColor: '#D8C5B4',
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono uppercase tracking-wider opacity-70">Dietary:</span>
            {['All', 'Eggless', 'Vegan', 'Nut-Free'].map((diet) => (
              <button
                key={diet}
                type="button"
                onClick={() => setDietFilter(diet)}
                className="min-h-[34px] px-3 py-1 rounded-full text-[11px] font-semibold border cursor-pointer"
                style={{
                  backgroundColor: dietFilter === diet ? '#738C78' : 'transparent',
                  color: dietFilter === diet ? '#FFF8EE' : '#332018',
                  borderColor: '#738C78',
                }}
              >
                {diet}
              </button>
            ))}
          </div>

          {filteredBakes.length === 0 ? (
            <div className="p-6 rounded-xl border border-dashed text-center text-sm" style={{ borderColor: '#B83B5E' }}>
              No bakes match that category and dietary filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {filteredBakes.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-dashed bg-[#FFFDF9] flex flex-col justify-between gap-3"
                  style={{ borderColor: '#D4BEA9' }}
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap gap-1">
                      <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded-full bg-[#F5E9DA]">
                        {item.category}
                      </span>
                      {item.dietary.map((d) => (
                        <span
                          key={d}
                          className="text-[10px] font-semibold px-2 py-0.5 rounded-full text-white"
                          style={{ backgroundColor: '#738C78' }}
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                    <h3 className="font-bold text-sm leading-snug" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                      {item.name}
                    </h3>
                    <p className="text-[11px] opacity-75 leading-relaxed">{item.note}</p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-dashed" style={{ borderColor: '#E8D8C3' }}>
                    <span className="font-bold text-sm">₹{item.priceINR}</span>
                    <button
                      type="button"
                      onClick={() => addToCart({ key: item.id, name: item.name, priceINR: item.priceINR, meta: item.category })}
                      className="min-h-[38px] px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                      style={{ backgroundColor: '#B83B5E', color: '#FFF8EE' }}
                    >
                      <Plus className="w-3.5 h-3.5" /> Add
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Custom Cake Builder + Pickup Slot Picker */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 p-4 sm:p-5 rounded-xl border border-dashed bg-[#FFFDF9] space-y-4" style={{ borderColor: '#B83B5E' }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xl font-bold inline-flex items-center gap-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                <Sparkles className="w-5 h-5 text-[#B83B5E]" /> Custom Cake Studio
              </h2>
              <span className="font-bold text-base" style={{ color: '#B83B5E' }}>
                ₹{cakePriceINR.toLocaleString('en-IN')}
              </span>
            </div>

            <CakeDiagramSVG
              shape={cakeShape}
              tier={cakeTier}
              frostingColor={activeFrostingObj.color}
              topper={cakeTopper}
              inscription={cakeText}
            />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-semibold">Weight</span>
                <select value={cakeWeight} onChange={(e) => setCakeWeight(e.target.value)} className="w-full min-h-[42px] px-2.5 border rounded-lg bg-white">
                  {['0.5 kg', '1 kg', '1.5 kg', '2 kg'].map((w) => <option key={w}>{w}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Shape</span>
                <select value={cakeShape} onChange={(e) => setCakeShape(e.target.value)} className="w-full min-h-[42px] px-2.5 border rounded-lg bg-white">
                  {['Round', 'Square', 'Heart'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Tier</span>
                <select value={cakeTier} onChange={(e) => setCakeTier(e.target.value)} className="w-full min-h-[42px] px-2.5 border rounded-lg bg-white">
                  {['Single Tier', 'Two Tier'].map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Topper</span>
                <select value={cakeTopper} onChange={(e) => setCakeTopper(e.target.value)} className="w-full min-h-[42px] px-2.5 border rounded-lg bg-white">
                  {['Fresh Berries', 'Dried Botanicals', 'Gold Acrylic', 'None'].map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="font-semibold">Sponge</span>
                <select value={cakeSponge} onChange={(e) => setCakeSponge(e.target.value)} className="w-full min-h-[42px] px-2.5 border rounded-lg bg-white">
                  {['Vanilla Bean', 'Belgian Dark', 'Red Velvet', 'Pistachio'].map((sp) => <option key={sp}>{sp}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="font-semibold">Filling</span>
                <select value={cakeFilling} onChange={(e) => setCakeFilling(e.target.value)} className="w-full min-h-[42px] px-2.5 border rounded-lg bg-white">
                  {['Strawberry Compote', 'Salted Caramel', 'Hazelnut Praline', 'Lemon Curd'].map((fl) => <option key={fl}>{fl}</option>)}
                </select>
              </label>
            </div>

            <div className="space-y-1.5 text-xs">
              <span className="font-semibold block">Frosting Swatch</span>
              <div className="flex flex-wrap gap-2">
                {FROSTINGS.map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setCakeFrosting(f.id)}
                    className="min-h-[38px] px-3 py-1.5 rounded-full border inline-flex items-center gap-2 cursor-pointer"
                    style={{
                      borderColor: cakeFrosting === f.id ? '#332018' : '#D8C5B4',
                      backgroundColor: cakeFrosting === f.id ? '#FFF8EE' : '#FFFFFF',
                    }}
                  >
                    <span className="w-3.5 h-3.5 rounded-full border border-[#332018]/30" style={{ backgroundColor: f.color }} />
                    <span>{f.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                maxLength={26}
                value={cakeText}
                onChange={(e) => setCakeText(e.target.value)}
                placeholder="Piped cake inscription (live on diagram)"
                className="flex-1 min-h-[44px] px-3 py-2 border rounded-lg bg-white text-xs"
              />
              <button
                type="button"
                onClick={handleAddCustomCake}
                className="min-h-[44px] px-5 py-2 rounded-full font-bold text-xs cursor-pointer shrink-0"
                style={{ backgroundColor: '#B83B5E', color: '#FFF8EE' }}
              >
                Add Custom Cake · ₹{cakePriceINR.toLocaleString('en-IN')}
              </button>
            </div>
          </div>

          {/* Right: Pickup / Delivery Slot Picker & Latest Order Ticket */}
          <div className="lg:col-span-5 space-y-4">
            <div className="p-4 sm:p-5 rounded-xl border border-dashed bg-[#FFFDF9] space-y-4" style={{ borderColor: '#738C78' }}>
              <h3 className="text-lg font-bold inline-flex items-center gap-2" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                <Clock className="w-4 h-4 text-[#738C78]" /> Pickup / Local Delivery Slot
              </h3>

              <div className="grid grid-cols-2 gap-2 text-xs">
                {['Pickup', 'Local Delivery'].map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setFulfillment(mode)}
                    className="min-h-[42px] px-3 py-2 rounded-lg border font-semibold cursor-pointer"
                    style={{
                      backgroundColor: fulfillment === mode ? '#332018' : '#FFFFFF',
                      color: fulfillment === mode ? '#FFF8EE' : '#332018',
                      borderColor: '#332018',
                    }}
                  >
                    {mode} {mode === 'Local Delivery' ? '(+₹120)' : '(Free)'}
                  </button>
                ))}
              </div>

              <div className="space-y-2">
                {SLOTS.map((s) => {
                  const disabled = s.status === 'cutoff';
                  const active = s.id === selectedSlotId;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      disabled={disabled}
                      onClick={() => setSelectedSlotId(s.id)}
                      className="w-full min-h-[44px] px-3 py-2 rounded-lg border text-xs flex items-center justify-between cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                      style={{
                        borderColor: active ? '#B83B5E' : '#D8C5B4',
                        backgroundColor: active ? '#FFF8EE' : '#FFFFFF',
                      }}
                    >
                      <span><strong>{s.day}</strong> · {s.window}</span>
                      <span className="text-[11px] font-mono">{s.note}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="w-full min-h-[44px] px-4 py-2 rounded-full font-bold text-xs cursor-pointer"
                style={{ backgroundColor: '#332018', color: '#FFF8EE' }}
              >
                Review Pastry Box &amp; Checkout ({totals.count} items)
              </button>
            </div>

            {latestTicket && (
              <div className="p-4 rounded-xl border-2 border-dashed bg-[#FFFDF9] space-y-2.5" style={{ borderColor: '#B83B5E' }}>
                <div className="flex items-center justify-between text-xs font-bold">
                  <span style={{ color: '#B83B5E' }}>BAKERY ORDER TICKET</span>
                  <span className="font-mono px-2 py-0.5 bg-[#332018] text-[#FFF8EE] rounded-sm">{latestTicket.id}</span>
                </div>
                <div className="text-xs space-y-0.5">
                  <div><strong>{latestTicket.customer}</strong> · {latestTicket.fulfillment}</div>
                  <div>Window: {latestTicket.slot}</div>
                  <div>Total: <strong>₹{latestTicket.totalINR.toLocaleString('en-IN')}</strong></div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleCopyTicket(latestTicket)}
                    className="min-h-[38px] px-3 py-1 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ borderColor: '#332018' }}
                  >
                    {copiedTicket === latestTicket.id ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTicket === latestTicket.id ? 'Copied' : 'Copy Ticket'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="min-h-[38px] px-3 py-1 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{ backgroundColor: '#738C78', color: '#FFF8EE' }}
                  >
                    <Printer className="w-3.5 h-3.5" /> Print
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>

      {/* Slide-Over Cart Drawer */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="w-full max-w-md h-full overflow-y-auto p-5 space-y-4 shadow-2xl" style={{ backgroundColor: '#FFF8EE', color: '#332018' }}>
            <div className="flex items-center justify-between border-b border-dashed pb-3" style={{ borderColor: '#B83B5E' }}>
              <h3 className="text-lg font-bold" style={{ fontFamily: "'Playfair Display', Georgia, serif" }}>
                Your Pastry Box ({totals.count})
              </h3>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                aria-label="Close pastry box"
                className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-full border cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="py-10 text-center text-sm opacity-75">
                Your pastry box is empty. Add items from the Daily Bake Counter or Custom Cake Studio.
              </div>
            ) : (
              <div className="space-y-2.5">
                {cart.map((item) => (
                  <div key={item.key} className="p-3 rounded-xl border border-dashed bg-[#FFFDF9] flex items-start justify-between gap-2" style={{ borderColor: '#D4BEA9' }}>
                    <div className="min-w-0">
                      <div className="font-bold text-xs">{item.name}</div>
                      <div className="text-[11px] opacity-75 truncate">{item.meta}</div>
                      <div className="text-xs font-bold mt-1">₹{(item.priceINR * item.qty).toLocaleString('en-IN')}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => updateQty(item.key, -1)} className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer" aria-label="Decrease quantity"><Minus className="w-3 h-3" /></button>
                      <span className="w-5 text-center text-xs font-bold">{item.qty}</span>
                      <button type="button" onClick={() => updateQty(item.key, 1)} className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer" aria-label="Increase quantity"><Plus className="w-3 h-3" /></button>
                      <button type="button" onClick={() => updateQty(item.key, -item.qty)} className="w-8 h-8 rounded-full text-red-700 flex items-center justify-center cursor-pointer" aria-label="Remove item"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Combo code (BAKE15)"
                  className="w-full min-h-[42px] pl-8 pr-3 border rounded-full bg-white text-xs uppercase"
                />
              </div>
              <button type="submit" className="min-h-[42px] px-4 rounded-full text-xs font-bold cursor-pointer" style={{ backgroundColor: '#738C78', color: '#FFF8EE' }}>
                Apply
              </button>
            </form>
            {promoMsg && <p className="text-[11px] text-[#B83B5E]">{promoMsg}</p>}

            <div className="p-3.5 rounded-xl bg-[#FFFDF9] border border-dashed space-y-1 text-xs" style={{ borderColor: '#B83B5E' }}>
              <div className="flex justify-between"><span>Subtotal</span><span>₹{totals.subtotal.toLocaleString('en-IN')}</span></div>
              {totals.discount > 0 && <div className="flex justify-between text-[#738C78]"><span>Combo (BAKE15)</span><span>-₹{totals.discount.toLocaleString('en-IN')}</span></div>}
              {totals.deliveryFee > 0 && <div className="flex justify-between"><span>Local Delivery</span><span>+₹{totals.deliveryFee}</span></div>}
              <div className="pt-1.5 border-t border-dashed flex justify-between font-bold text-sm"><span>Total</span><span>₹{totals.total.toLocaleString('en-IN')}</span></div>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-2.5">
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Your Name for Bakery Ticket"
                className="w-full min-h-[44px] px-3 py-2 border rounded-xl bg-white text-xs"
              />
              {checkoutErr && <p className="text-xs text-red-700">{checkoutErr}</p>}
              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 rounded-full font-bold text-xs cursor-pointer"
                style={{ backgroundColor: '#B83B5E', color: '#FFF8EE' }}
              >
                Place Bakery Order · ₹{totals.total.toLocaleString('en-IN')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MielAndCrumbDemo;
