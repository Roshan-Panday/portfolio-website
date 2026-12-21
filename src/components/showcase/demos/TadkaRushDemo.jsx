import React, { useState, useEffect, useMemo } from 'react';
import {
  Flame,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  X,
  Check,
  Clock,
  Tag,
  RotateCcw,
  Leaf,
  ChefHat,
  ArrowRight,
} from 'lucide-react';
import { useDemoStorage } from '../DemoStageShell';

const MENU_ITEMS = [
  { id: 'paneer-tikka-roll', name: 'Charred Paneer Kathi Roll', cat: 'Rolls', price: 219, veg: true, spicyDefault: 'Medium', desc: 'Flaky Malabar paratha, smoked malai paneer, pickled shallots & mint chutney.' },
  { id: 'bhuna-chicken-roll', name: 'Old Delhi Bhuna Chicken Roll', cat: 'Rolls', price: 249, veg: false, spicyDefault: 'Teekha', desc: 'Slow-cooked pulled chicken, egg-washed paratha, raw onion rings.' },
  { id: 'ghee-roast-bowl', name: 'Kundapur Ghee Roast Bowl', cat: 'Bowls', price: 289, veg: true, spicyDefault: 'Teekha', desc: 'Toasted paneer cubes in roasted Byadgi chili masala over jeera rice & slaw.' },
  { id: 'rajma-chawal-bowl', name: 'Smoked Rajma & Crisp Aloo Bowl', cat: 'Bowls', price: 229, veg: true, spicyDefault: 'Mild', desc: '24-hour Jammu rajma, garlic tadka, papad crumble & green chili pickle.' },
  { id: 'kurkure-momos', name: 'Tandoori Kurkure Momos (6 pcs)', cat: 'Momos', price: 189, veg: true, spicyDefault: 'Medium', desc: 'Crisp cornflake-crusted dumplings tossed in smoky chaat dust & chili dip.' },
  { id: 'steamed-chicken-momo', name: 'Darjeeling Steamed Chicken Momos', cat: 'Momos', price: 199, veg: false, spicyDefault: 'Medium', desc: 'Thin-skin dumplings with ginger broth & roasted tomato-sesame chutney.' },
  { id: 'kesar-thandai', name: 'Almond Kesar Thandai Bottle', cat: 'Thandai & Chai', price: 149, veg: true, spicyDefault: 'Mild', desc: 'Stone-ground melon seeds, black pepper, saffron & chilled milk.' },
  { id: 'cutting-chai-flask', name: 'Adrak Elaichi Cutting Chai Flask', cat: 'Thandai & Chai', price: 129, veg: true, spicyDefault: 'Mild', desc: 'Strong Assam CTC brewed with crushed ginger & green cardamom (serves 2).' },
  { id: 'tawa-combo', name: 'Office Tawa Combo (Roll + Momos + Chai)', cat: 'Combos', price: 399, veg: true, spicyDefault: 'Medium', desc: '1 Paneer Kathi Roll + 4 Tandoori Momos + 1 Cutting Chai.' },
  { id: 'feast-combo', name: 'Late-Night Street Feast (2 Rolls + Bowl + 2 Thandai)', cat: 'Combos', price: 749, veg: false, spicyDefault: 'Teekha', desc: '2 signature rolls, 1 ghee roast bowl, and 2 chilled thandai bottles.' },
];

const ADDONS = [
  { id: 'chutney', label: 'Extra Mint-Coriander Chutney', price: 25 },
  { id: 'double-paneer', label: 'Double Paneer / Protein', price: 75 },
  { id: 'butter-drizzle', label: 'Amul Butter Masala Drizzle', price: 45 },
  { id: 'papad', label: 'Roasted Masala Papad Crumble', price: 30 },
];

const SPICE_LEVELS = ['Mild', 'Medium', 'Teekha', 'Extra Chili'];
const TRACKER_STAGES = ['Placed', 'On Tawa', 'Packing', 'Out for Delivery'];

function StreetFoodIllustration() {
  return (
    <svg viewBox="0 0 180 110" className="w-36 h-24 shrink-0" aria-hidden="true">
      <rect x="6" y="8" width="168" height="94" rx="8" fill="#F5A623" stroke="#171212" strokeWidth="3" />
      <circle cx="90" cy="56" r="32" fill="#FFF6E5" stroke="#171212" strokeWidth="2.5" />
      <path d="M62 62 Q90 36 118 62 Z" fill="#D92B2B" stroke="#171212" strokeWidth="2" />
      <circle cx="80" cy="54" r="4" fill="#F5A623" />
      <circle cx="96" cy="52" r="4.5" fill="#2B7A4B" />
      <circle cx="105" cy="57" r="3.5" fill="#FFF6E5" />
      <path d="M74 28 Q78 18 74 12 M92 26 Q96 16 92 10 M108 28 Q112 18 108 12" stroke="#171212" strokeWidth="2.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function TadkaRushDemo() {
  const [activeCat, setActiveCat] = useState('All');
  const [cart, setCart] = useDemoStorage('tadka_cart', [
    {
      uid: 'paneer-tikka-roll-Medium-false',
      itemId: 'paneer-tikka-roll',
      name: 'Charred Paneer Kathi Roll',
      unitPrice: 219,
      qty: 1,
      spice: 'Medium',
      jain: false,
      addons: [],
    },
  ]);

  const [customizingItem, setCustomizingItem] = useState(null);
  const [spiceChoice, setSpiceChoice] = useState('Medium');
  const [addonChoices, setAddonChoices] = useState([]);
  const [jainToggle, setJainToggle] = useState(false);

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useDemoStorage('tadka_coupon', '');
  const [couponMsg, setCouponMsg] = useState('');
  const [tipINR, setTipINR] = useDemoStorage('tadka_tip', 20);
  const [customerNote, setCustomerNote] = useState('');
  const [checkoutErr, setCheckoutErr] = useState('');

  const [activeOrder, setActiveOrder] = useDemoStorage('tadka_active_order', null);
  const [orderHistory, setOrderHistory] = useDemoStorage('tadka_orders', []);

  // Auto-advance live KOT tracker every 5.5s when an active order is in progress
  useEffect(() => {
    if (!activeOrder || activeOrder.stageIdx >= TRACKER_STAGES.length - 1) return undefined;
    const timer = setInterval(() => {
      setActiveOrder((prev) => {
        if (!prev || prev.stageIdx >= TRACKER_STAGES.length - 1) return prev;
        return { ...prev, stageIdx: prev.stageIdx + 1 };
      });
    }, 5500);
    return () => clearInterval(timer);
  }, [activeOrder, setActiveOrder]);

  const filteredMenu = useMemo(() => {
    if (activeCat === 'All') return MENU_ITEMS;
    return MENU_ITEMS.filter((m) => m.cat === activeCat);
  }, [activeCat]);

  const openCustomize = (item) => {
    setCustomizingItem(item);
    setSpiceChoice(item.spicyDefault);
    setAddonChoices([]);
    setJainToggle(false);
  };

  const confirmCustomAdd = () => {
    if (!customizingItem) return;
    const addonObjs = addonChoices.map((id) => ADDONS.find((a) => a.id === id)).filter(Boolean);
    const addonCost = addonObjs.reduce((s, a) => s + a.price, 0);
    const unitPrice = customizingItem.price + addonCost;
    const sortedAddons = [...addonChoices].sort().join(',');
    const uid = `${customizingItem.id}-${spiceChoice}-${jainToggle}-${sortedAddons}`;

    setCart((prev) => {
      const existing = prev.find((x) => x.uid === uid);
      if (existing) {
        return prev.map((x) => (x.uid === uid ? { ...x, qty: x.qty + 1 } : x));
      }
      return [
        ...prev,
        {
          uid,
          itemId: customizingItem.id,
          name: customizingItem.name,
          unitPrice,
          qty: 1,
          spice: spiceChoice,
          jain: jainToggle,
          addons: addonObjs.map((a) => a.label),
        },
      ];
    });
    setCustomizingItem(null);
  };

  const updateQty = (uid, delta) => {
    setCart((prev) =>
      prev
        .map((x) => (x.uid === uid ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0)
    );
  };

  const billing = useMemo(() => {
    const subtotal = cart.reduce((s, x) => s + x.unitPrice * x.qty, 0);
    const packaging = subtotal > 0 ? 25 : 0;
    let discount = 0;
    if (appliedCoupon === 'SPICE50' && subtotal >= 299) discount = 50;
    else if (appliedCoupon === 'LUNCH20') discount = Math.min(140, Math.round(subtotal * 0.2));
    const taxable = Math.max(0, subtotal - discount + packaging);
    const gst = Math.round(taxable * 0.05);
    const tip = subtotal > 0 ? tipINR : 0;
    const total = taxable + gst + tip;
    return { subtotal, packaging, discount, gst, tip, total };
  }, [cart, appliedCoupon, tipINR]);

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (code === 'SPICE50') {
      if (billing.subtotal < 299) {
        setCouponMsg('SPICE50 needs a ₹299+ cart subtotal.');
        return;
      }
      setAppliedCoupon('SPICE50');
      setCouponMsg('');
      setCouponInput('');
      return;
    }
    if (code === 'LUNCH20') {
      setAppliedCoupon('LUNCH20');
      setCouponMsg('');
      setCouponInput('');
      return;
    }
    setCouponMsg('Invalid code. Try SPICE50 or LUNCH20.');
  };

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    if (cart.length === 0) {
      setCheckoutErr('Your tiffin cart is empty. Add rolls, bowls, or momos first.');
      return;
    }
    setCheckoutErr('');
    const kotId = `KOT-${Math.floor(100 + Math.random() * 899)}`;
    const newOrder = {
      kotId,
      items: cart,
      total: billing.total,
      note: customerNote.trim(),
      stageIdx: 0,
      placedAt: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    };
    setActiveOrder(newOrder);
    setOrderHistory((prev) => [newOrder, ...prev.slice(0, 4)]);
    setCart([]);
    setCustomerNote('');
  };

  const handleReorder = (ord) => {
    setCart(ord.items);
  };

  return (
    <div
      className="demo-tadka min-h-full w-full overflow-x-hidden pb-10"
      style={{
        backgroundColor: '#FFF6E5',
        color: '#171212',
        fontFamily: "'Space Grotesk', system-ui, sans-serif",
      }}
    >
      {/* Poster-Pop Street Kitchen Header */}
      <header className="border-b-[3px] border-[#171212] bg-[#D92B2B] text-[#FFF6E5] px-4 sm:px-8 py-4">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1 min-w-0">
            <div className="inline-block px-2 py-0.5 bg-[#F5A623] text-[#171212] text-[10px] font-black uppercase tracking-widest border-2 border-[#171212]">
              Hot Tawa Dispatch · 22 Mins
            </div>
            <h1 className="text-2xl sm:text-4xl font-black uppercase tracking-tight leading-none">
              TADKA RUSH
            </h1>
            <p className="text-xs font-semibold opacity-95">
              Kathi Rolls · Ghee Roast Bowls · Kurkure Momos · Cold Thandai
            </p>
          </div>
          <StreetFoodIllustration />
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Category Tabs, Menu Grid & Live KOT Tracker */}
        <div className="lg:col-span-7 space-y-5">
          {activeOrder && (
            <div className="p-4 bg-[#171212] text-[#FFF6E5] border-[3px] border-[#171212] rounded-xl space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ChefHat className="w-5 h-5 text-[#F5A623]" />
                  <span className="font-black uppercase text-sm">
                    Live KOT {activeOrder.kotId} · {activeOrder.placedAt}
                  </span>
                </div>
                {activeOrder.stageIdx < TRACKER_STAGES.length - 1 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setActiveOrder((prev) =>
                        prev ? { ...prev, stageIdx: Math.min(TRACKER_STAGES.length - 1, prev.stageIdx + 1) } : prev
                      )
                    }
                    className="min-h-[34px] px-3 py-1 bg-[#F5A623] text-[#171212] font-black text-[11px] uppercase rounded-md cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>Next Stage</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                ) : (
                  <span className="px-2.5 py-1 bg-emerald-500 text-[#171212] text-[10px] font-black uppercase rounded-md">
                    Delivered Hot
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {TRACKER_STAGES.map((st, idx) => {
                  const done = idx <= activeOrder.stageIdx;
                  return (
                    <div
                      key={st}
                      className="p-2 rounded-md border text-center text-[11px] font-bold"
                      style={{
                        borderColor: done ? '#F5A623' : 'rgba(255,246,229,0.2)',
                        backgroundColor: done ? '#D92B2B' : 'rgba(255,255,255,0.05)',
                        color: done ? '#FFF6E5' : 'rgba(255,246,229,0.5)',
                      }}
                    >
                      {idx + 1}. {st}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {['All', 'Rolls', 'Bowls', 'Momos', 'Thandai & Chai', 'Combos'].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCat(cat)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-lg border-2 border-[#171212] text-xs font-black uppercase whitespace-nowrap cursor-pointer shrink-0 transition-colors"
                style={{
                  backgroundColor: activeCat === cat ? '#F5A623' : '#FFFFFF',
                  color: '#171212',
                }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Menu Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {filteredMenu.map((item) => (
              <div
                key={item.id}
                className="p-4 rounded-xl border-2 border-[#171212] bg-white flex flex-col justify-between gap-3"
                style={{ boxShadow: '3px 3px 0 #171212' }}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`px-2 py-0.5 text-[10px] font-black uppercase border border-[#171212] ${
                        item.veg ? 'bg-emerald-100 text-emerald-900' : 'bg-rose-100 text-rose-900'
                      }`}
                    >
                      {item.veg ? 'VEG' : 'NON-VEG'}
                    </span>
                    <span className="text-[10px] font-bold uppercase text-[#D92B2B] inline-flex items-center gap-0.5">
                      <Flame className="w-3 h-3" /> {item.spicyDefault}
                    </span>
                  </div>
                  <h3 className="font-black text-base leading-snug">{item.name}</h3>
                  <p className="text-xs opacity-75 leading-relaxed">{item.desc}</p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#171212]/15">
                  <span className="text-base font-black">₹{item.price}</span>
                  <button
                    type="button"
                    onClick={() => openCustomize(item)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-lg bg-[#D92B2B] hover:bg-[#b82121] text-[#FFF6E5] border-2 border-[#171212] text-xs font-black uppercase cursor-pointer"
                  >
                    + Customize
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Cart, Coupons, GST/Tip & Order History */}
        <div className="lg:col-span-5 space-y-4">
          <div
            className="p-4 sm:p-5 rounded-xl border-[2.5px] border-[#171212] bg-white space-y-4"
            style={{ boxShadow: '4px 4px 0 #171212' }}
          >
            <div className="flex items-center justify-between border-b-2 border-[#171212] pb-2.5">
              <h2 className="text-lg font-black uppercase flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 text-[#D92B2B]" /> Your Tiffin Box
              </h2>
              <span className="text-xs font-black px-2 py-0.5 bg-[#F5A623] border border-[#171212]">
                {cart.reduce((s, x) => s + x.qty, 0)} items
              </span>
            </div>

            {cart.length === 0 ? (
              <p className="text-xs text-center py-6 opacity-70 font-semibold">
                Tiffin box empty — tap &ldquo;+ Customize&rdquo; on any street dish.
              </p>
            ) : (
              <div className="space-y-2.5">
                {cart.map((c) => (
                  <div key={c.uid} className="p-2.5 rounded-lg border-2 border-[#171212]/20 bg-[#FFF6E5]/60 flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-black text-xs">{c.name}</div>
                      <div className="text-[10.5px] font-semibold opacity-75">
                        Spice: {c.spice}{c.jain ? ' · Jain' : ''}{c.addons.length ? ` · +${c.addons.join(', ')}` : ''}
                      </div>
                      <div className="text-xs font-black mt-1">₹{c.unitPrice * c.qty}</div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button type="button" onClick={() => updateQty(c.uid, -1)} className="w-8 h-8 border-2 border-[#171212] bg-white rounded flex items-center justify-center cursor-pointer" aria-label="Decrease"><Minus className="w-3 h-3" /></button>
                      <span className="w-5 text-center text-xs font-black">{c.qty}</span>
                      <button type="button" onClick={() => updateQty(c.uid, 1)} className="w-8 h-8 border-2 border-[#171212] bg-[#F5A623] rounded flex items-center justify-center cursor-pointer" aria-label="Increase"><Plus className="w-3 h-3" /></button>
                      <button type="button" onClick={() => updateQty(c.uid, -c.qty)} className="w-8 h-8 text-[#D92B2B] flex items-center justify-center cursor-pointer" aria-label="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Coupon */}
            <form onSubmit={handleApplyCoupon} className="space-y-1.5">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="SPICE50 or LUNCH20"
                    className="w-full min-h-[42px] pl-8 pr-3 border-2 border-[#171212] rounded-lg text-xs font-bold uppercase"
                  />
                </div>
                <button type="submit" className="min-h-[42px] px-4 bg-[#171212] text-[#FFF6E5] rounded-lg text-xs font-black uppercase cursor-pointer">
                  Apply
                </button>
              </div>
              {couponMsg && <p className="text-[11px] font-bold text-[#D92B2B]">{couponMsg}</p>}
              {appliedCoupon && (
                <div className="text-[11px] font-bold flex items-center justify-between px-2.5 py-1 bg-emerald-100 border border-emerald-700 rounded">
                  <span>Applied: {appliedCoupon} (-₹{billing.discount})</span>
                  <button type="button" onClick={() => setAppliedCoupon('')} className="underline cursor-pointer">Remove</button>
                </div>
              )}
            </form>

            {/* Tip Selector */}
            <div className="space-y-1.5">
              <span className="text-[11px] font-black uppercase">Rider Tip</span>
              <div className="grid grid-cols-4 gap-1.5">
                {[0, 20, 40, 60].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTipINR(amt)}
                    className="min-h-[36px] border-2 border-[#171212] rounded-md text-xs font-black cursor-pointer"
                    style={{
                      backgroundColor: tipINR === amt ? '#F5A623' : '#FFFFFF',
                    }}
                  >
                    {amt === 0 ? 'None' : `₹${amt}`}
                  </button>
                ))}
              </div>
            </div>

            {/* Bill Breakdown */}
            <div className="p-3 rounded-lg bg-[#FFF6E5] border-2 border-[#171212] space-y-1 text-xs font-bold">
              <div className="flex justify-between"><span>Item Subtotal</span><span>₹{billing.subtotal}</span></div>
              <div className="flex justify-between"><span>Hot-Box Packaging</span><span>₹{billing.packaging}</span></div>
              {billing.discount > 0 && <div className="flex justify-between text-emerald-800"><span>Coupon ({appliedCoupon})</span><span>-₹{billing.discount}</span></div>}
              <div className="flex justify-between"><span>Restaurant GST (5%)</span><span>₹{billing.gst}</span></div>
              {billing.tip > 0 && <div className="flex justify-between"><span>Rider Tip</span><span>₹{billing.tip}</span></div>}
              <div className="pt-1.5 border-t-2 border-[#171212] flex justify-between text-base font-black">
                <span>TO PAY</span>
                <span>₹{billing.total}</span>
              </div>
            </div>

            <form onSubmit={handlePlaceOrder} className="space-y-2">
              <input
                type="text"
                value={customerNote}
                onChange={(e) => setCustomerNote(e.target.value)}
                placeholder="Delivery instructions / bell code (optional)"
                className="w-full min-h-[42px] px-3 border-2 border-[#171212] rounded-lg text-xs font-semibold"
              />
              {checkoutErr && <p className="text-xs font-bold text-[#D92B2B]">{checkoutErr}</p>}
              <button
                type="submit"
                className="w-full min-h-[46px] px-4 py-2.5 bg-[#D92B2B] hover:bg-[#b82121] text-[#FFF6E5] border-2 border-[#171212] rounded-lg font-black text-xs uppercase tracking-wider cursor-pointer"
                style={{ boxShadow: '3px 3px 0 #171212' }}
              >
                Fire Kitchen KOT · ₹{billing.total}
              </button>
            </form>
          </div>

          {/* Persisted Order History & Reorder */}
          {orderHistory.length > 0 && (
            <div className="p-4 rounded-xl border-2 border-[#171212] bg-white space-y-2.5">
              <div className="text-xs font-black uppercase flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D92B2B]" /> Recent Orders
              </div>
              {orderHistory.map((ord) => (
                <div key={ord.kotId} className="p-2.5 rounded-lg border border-[#171212]/25 bg-[#FFF6E5]/50 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <div className="font-black">{ord.kotId} · ₹{ord.total}</div>
                    <div className="text-[11px] opacity-75 truncate">{ord.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleReorder(ord)}
                    className="min-h-[36px] px-3 py-1 bg-[#F5A623] border-2 border-[#171212] rounded-md text-[11px] font-black uppercase inline-flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3 h-3" /> Reorder
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Spice Level & Add-on Customization Modal */}
      {customizingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <div
            className="w-full max-w-md rounded-xl border-[3px] border-[#171212] bg-[#FFF6E5] p-5 space-y-4 shadow-2xl"
            role="dialog"
            aria-modal="true"
            aria-label={`Customize ${customizingItem.name}`}
          >
            <div className="flex items-start justify-between gap-2 border-b-2 border-[#171212] pb-2.5">
              <div>
                <h3 className="font-black text-lg leading-tight">{customizingItem.name}</h3>
                <p className="text-xs font-bold text-[#D92B2B]">Base ₹{customizingItem.price}</p>
              </div>
              <button
                type="button"
                onClick={() => setCustomizingItem(null)}
                aria-label="Close customization modal"
                className="min-w-[40px] min-h-[40px] border-2 border-[#171212] bg-white rounded-lg flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1.5">
              <div className="text-xs font-black uppercase">1. Choose Spice Level</div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SPICE_LEVELS.map((sp) => (
                  <button
                    key={sp}
                    type="button"
                    onClick={() => setSpiceChoice(sp)}
                    className="min-h-[38px] px-2 py-1 border-2 border-[#171212] rounded-lg text-xs font-black cursor-pointer"
                    style={{
                      backgroundColor: spiceChoice === sp ? '#D92B2B' : '#FFFFFF',
                      color: spiceChoice === sp ? '#FFF6E5' : '#171212',
                    }}
                  >
                    {sp}
                  </button>
                ))}
              </div>
            </div>

            <label className="p-3 rounded-lg border-2 border-[#171212] bg-white flex items-center justify-between gap-2 cursor-pointer text-xs">
              <span className="inline-flex items-center gap-2 font-black">
                <Leaf className="w-4 h-4 text-emerald-700" />
                Jain / No-Onion-Garlic Prep
              </span>
              <input
                type="checkbox"
                checked={jainToggle}
                onChange={(e) => setJainToggle(e.target.checked)}
                className="w-4 h-4 accent-emerald-700"
              />
            </label>

            <div className="space-y-1.5">
              <div className="text-xs font-black uppercase">2. Street Add-Ons</div>
              <div className="space-y-1.5">
                {ADDONS.map((ad) => {
                  const checked = addonChoices.includes(ad.id);
                  return (
                    <label
                      key={ad.id}
                      className="p-2.5 rounded-lg border-2 border-[#171212]/30 bg-white flex items-center justify-between gap-2 cursor-pointer text-xs font-bold"
                    >
                      <span className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() =>
                            setAddonChoices((prev) =>
                              prev.includes(ad.id) ? prev.filter((x) => x !== ad.id) : [...prev, ad.id]
                            )
                          }
                          className="w-4 h-4 accent-[#D92B2B]"
                        />
                        <span>{ad.label}</span>
                      </span>
                      <span>+₹{ad.price}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              onClick={confirmCustomAdd}
              className="w-full min-h-[46px] px-4 py-2.5 bg-[#F5A623] hover:bg-[#eab246] border-2 border-[#171212] rounded-lg font-black text-xs uppercase cursor-pointer inline-flex items-center justify-center gap-2"
            >
              <Check className="w-4 h-4" />
              <span>
                Add to Tiffin · ₹
                {customizingItem.price +
                  addonChoices.reduce((s, id) => s + (ADDONS.find((a) => a.id === id)?.price || 0), 0)}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TadkaRushDemo;
