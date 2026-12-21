import React, { useState, useEffect, useMemo } from 'react';
import {
  ShoppingBag,
  Ruler,
  X,
  Plus,
  Minus,
  Trash2,
  Check,
  Tag,
  Truck,
} from 'lucide-react';
import { useDemoStorage } from '../DemoStageShell';

const DROP_ITEMS = [
  {
    id: 'kd-tee',
    sku: 'KD-041',
    name: '280GSM Heavyweight Box Tee',
    price: 1899,
    colors: [
      { name: 'Chalk', hex: '#F4F4F0' },
      { name: 'Carbon', hex: '#141414' },
      { name: 'Safety Orange', hex: '#FF4F00' },
    ],
    stock: { XS: 4, S: 6, M: 3, L: 2, XL: 4, XXL: 1 },
  },
  {
    id: 'kd-cargo',
    sku: 'KD-042',
    name: 'Ripstop Articulated Cargo Pant',
    price: 3499,
    colors: [
      { name: 'Carbon', hex: '#141414' },
      { name: 'Slate', hex: '#4B525A' },
    ],
    stock: { XS: 2, S: 5, M: 4, L: 2, XL: 3, XXL: 2 },
  },
  {
    id: 'kd-shell',
    sku: 'KD-043',
    name: 'Cropped Technical Ripstop Shell',
    price: 4299,
    colors: [
      { name: 'Safety Orange', hex: '#FF4F00' },
      { name: 'Carbon', hex: '#141414' },
    ],
    stock: { XS: 1, S: 3, M: 2, L: 2, XL: 1, XXL: 2 },
  },
  {
    id: 'kd-hoodie',
    sku: 'KD-044',
    name: 'Acid-Wash Drop-Shoulder Hoodie',
    price: 3199,
    colors: [
      { name: 'Ash', hex: '#CFCFC8' },
      { name: 'Carbon', hex: '#141414' },
    ],
    stock: { XS: 3, S: 4, M: 2, L: 1, XL: 3, XXL: 2 },
  },
];

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const SIZE_CHART = [
  { size: 'XS', chest: '38"', length: '25.5"', waist: '28"' },
  { size: 'S', chest: '40"', length: '26.5"', waist: '30"' },
  { size: 'M', chest: '42"', length: '27.5"', waist: '32"' },
  { size: 'L', chest: '44"', length: '28.5"', waist: '34"' },
  { size: 'XL', chest: '46"', length: '29.5"', waist: '36"' },
  { size: 'XXL', chest: '48"', length: '30.5"', waist: '38"' },
];

function GarmentSVG({ id, colorHex, detailMode }) {
  const stroke = colorHex === '#141414' ? '#F4F4F0' : '#0C0C0C';
  return (
    <svg viewBox="0 0 180 130" className="w-full h-32 bg-[#EAEAE4] border-b border-[#0C0C0C]" aria-hidden="true">
      {id === 'kd-cargo' ? (
        <g>
          <path d="M58 18 L122 18 L132 114 L98 114 L90 58 L82 114 L48 114 Z" fill={colorHex} stroke={stroke} strokeWidth="2.5" />
          <rect x="52" y="56" width="16" height="22" fill="#FF4F00" stroke="#0C0C0C" strokeWidth="1.5" />
          <rect x="112" y="56" width="16" height="22" fill="#FF4F00" stroke="#0C0C0C" strokeWidth="1.5" />
        </g>
      ) : (
        <g>
          <path d="M46 28 L72 18 Q90 26 108 18 L134 28 L152 54 L130 66 L122 48 L122 114 L58 114 L58 48 L50 66 L28 54 Z" fill={colorHex} stroke={stroke} strokeWidth="2.5" />
          {detailMode ? (
            <g>
              <rect x="74" y="48" width="32" height="18" fill="#FF4F00" stroke="#0C0C0C" strokeWidth="1.5" />
              <line x1="78" y1="57" x2="102" y2="57" stroke="#0C0C0C" strokeWidth="2" />
            </g>
          ) : (
            <text x="90" y="72" textAnchor="middle" fontSize="9" fontWeight="900" fill={colorHex === '#141414' ? '#FF4F00' : '#0C0C0C'} fontFamily="monospace">
              KD//009
            </text>
          )}
        </g>
      )}
    </svg>
  );
}

export function KineticDropDemo() {
  const [dropSecs, setDropSecs] = useState(5420);
  const [colorById, setColorById] = useState({
    'kd-tee': 0,
    'kd-cargo': 0,
    'kd-shell': 0,
    'kd-hoodie': 0,
  });
  const [sizeById, setSizeById] = useState({
    'kd-tee': 'M',
    'kd-cargo': 'M',
    'kd-shell': 'L',
    'kd-hoodie': 'L',
  });
  const [detailById, setDetailById] = useState({});
  const [bag, setBag] = useDemoStorage('kinetic_bag', []);
  const [bagOpen, setBagOpen] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useDemoStorage('kinetic_promo', '');
  const [promoMsg, setPromoMsg] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [err, setErr] = useState('');
  const [orders, setOrders] = useDemoStorage('kinetic_orders', []);

  useEffect(() => {
    const timer = setInterval(() => {
      setDropSecs((s) => (s <= 1 ? 5420 : s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getRemainingStock = (item, size) => {
    const base = item.stock[size] || 0;
    const inBag = bag
      .filter((b) => b.itemId === item.id && b.size === size)
      .reduce((s, b) => s + b.qty, 0);
    return Math.max(0, base - inBag);
  };

  const addToBag = (item) => {
    const size = sizeById[item.id] || 'M';
    const rem = getRemainingStock(item, size);
    if (rem <= 0) return;
    const color = item.colors[colorById[item.id] || 0];
    const uid = `${item.id}-${size}-${color.name}`;
    setBag((prev) => {
      const existing = prev.find((x) => x.uid === uid);
      if (existing) {
        return prev.map((x) => (x.uid === uid ? { ...x, qty: x.qty + 1 } : x));
      }
      return [...prev, { uid, itemId: item.id, name: item.name, price: item.price, size, color: color.name, qty: 1 }];
    });
    setBagOpen(true);
  };

  const updateBagQty = (uid, delta) => {
    setBag((prev) => {
      const target = prev.find((x) => x.uid === uid);
      if (!target) return prev;
      if (delta > 0) {
        const itemObj = DROP_ITEMS.find((i) => i.id === target.itemId);
        if (itemObj && getRemainingStock(itemObj, target.size) <= 0) return prev;
      }
      return prev
        .map((x) => (x.uid === uid ? { ...x, qty: x.qty + delta } : x))
        .filter((x) => x.qty > 0);
    });
  };

  const bagTotals = useMemo(() => {
    const subtotal = bag.reduce((s, x) => s + x.price * x.qty, 0);
    const discount = appliedPromo === 'DROP10' ? Math.round(subtotal * 0.1) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const freeShipThreshold = 4999;
    const shipping = afterDiscount === 0 || afterDiscount >= freeShipThreshold ? 0 : 199;
    const total = afterDiscount + shipping;
    const shipProgress = Math.min(100, Math.round((afterDiscount / freeShipThreshold) * 100));
    const remainingForFreeShip = Math.max(0, freeShipThreshold - afterDiscount);
    const count = bag.reduce((s, x) => s + x.qty, 0);
    return { subtotal, discount, shipping, total, shipProgress, remainingForFreeShip, count };
  }, [bag, appliedPromo]);

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code !== 'DROP10') {
      setPromoMsg('Try code DROP10 for 10% off.');
      return;
    }
    setPromoMsg('');
    setAppliedPromo('DROP10');
    setPromoInput('');
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (bag.length === 0) {
      setErr('Your drop bag is empty.');
      return;
    }
    if (!customerName.trim()) {
      setErr('Enter recipient name for dispatch.');
      return;
    }
    setErr('');
    const receipt = {
      id: `KD-${Math.floor(1000 + Math.random() * 9000)}`,
      customer: customerName.trim(),
      items: bag,
      total: bagTotals.total,
    };
    setOrders((prev) => [receipt, ...prev]);
    setBag([]);
    setCustomerName('');
  };

  const hh = String(Math.floor(dropSecs / 3600)).padStart(2, '0');
  const mm = String(Math.floor((dropSecs % 3600) / 60)).padStart(2, '0');
  const ss = String(dropSecs % 60).padStart(2, '0');

  return (
    <div
      className="demo-kinetic min-h-full w-full overflow-x-hidden pb-12 font-mono"
      style={{
        backgroundColor: '#F4F4F0',
        color: '#0C0C0C',
      }}
    >
      {/* Top Countdown & Barcode Strip */}
      <div className="bg-[#0C0C0C] text-[#F4F4F0] px-4 py-2 text-[11px] flex flex-wrap items-center justify-between gap-2 border-b border-[#0C0C0C]">
        <span className="font-bold uppercase tracking-widest">
          DROP 009 // ARCHIVE UTILITY · FREE SHIPPING ₹4,999+
        </span>
        <span className="px-2 py-0.5 bg-[#FF4F00] text-[#0C0C0C] font-black">
          CLOSES IN {hh}:{mm}:{ss}
        </span>
      </div>

      <header className="px-4 sm:px-8 py-4 border-b-2 border-[#0C0C0C] flex flex-wrap items-center justify-between gap-3 bg-white">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 36 22" className="w-9 h-5 shrink-0" aria-hidden="true">
            <rect x="0" y="0" width="3" height="22" fill="#0C0C0C" />
            <rect x="5" y="0" width="1.5" height="22" fill="#0C0C0C" />
            <rect x="9" y="0" width="4" height="22" fill="#0C0C0C" />
            <rect x="16" y="0" width="2" height="22" fill="#FF4F00" />
            <rect x="21" y="0" width="3" height="22" fill="#0C0C0C" />
            <rect x="27" y="0" width="1.5" height="22" fill="#0C0C0C" />
            <rect x="31" y="0" width="5" height="22" fill="#0C0C0C" />
          </svg>
          <h1 className="text-xl sm:text-2xl font-black uppercase tracking-tight">KINETIC DROP</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="min-h-[40px] px-3 py-1.5 border-2 border-[#0C0C0C] bg-[#F4F4F0] text-xs font-bold uppercase inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Ruler className="w-3.5 h-3.5" /> Size Guide
          </button>
          <button
            type="button"
            onClick={() => setBagOpen(true)}
            className="min-h-[40px] px-3.5 py-1.5 border-2 border-[#0C0C0C] bg-[#FF4F00] text-[#0C0C0C] text-xs font-black uppercase inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" /> Bag ({bagTotals.count})
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 space-y-6">
        {/* Lookbook Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {DROP_ITEMS.map((item) => {
            const cIdx = colorById[item.id] || 0;
            const activeColor = item.colors[cIdx] || item.colors[0];
            const activeSize = sizeById[item.id] || 'M';
            const remStock = getRemainingStock(item, activeSize);
            const isDetail = Boolean(detailById[item.id]);

            return (
              <div key={item.id} className="border-2 border-[#0C0C0C] bg-white flex flex-col justify-between">
                <div>
                  <GarmentSVG id={item.id} colorHex={activeColor.hex} detailMode={isDetail} />
                  <div className="p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-bold opacity-60">{item.sku}</span>
                      <button
                        type="button"
                        onClick={() => setDetailById((p) => ({ ...p, [item.id]: !p[item.id] }))}
                        className="underline font-bold cursor-pointer"
                      >
                        {isDetail ? 'Front View' : 'Detail View'}
                      </button>
                    </div>
                    <h2 className="font-black text-sm uppercase leading-snug">{item.name}</h2>
                    <div className="text-base font-black">₹{item.price.toLocaleString('en-IN')}</div>

                    {/* Colorway Swatches */}
                    <div className="flex items-center gap-1.5">
                      {item.colors.map((col, idx) => (
                        <button
                          key={col.name}
                          type="button"
                          onClick={() => setColorById((p) => ({ ...p, [item.id]: idx }))}
                          title={col.name}
                          aria-label={`Select ${col.name}`}
                          className="w-6 h-6 border-2 cursor-pointer"
                          style={{
                            backgroundColor: col.hex,
                            borderColor: idx === cIdx ? '#FF4F00' : '#0C0C0C',
                          }}
                        />
                      ))}
                      <span className="text-[10px] ml-1 opacity-75">{activeColor.name}</span>
                    </div>

                    {/* Size Picker */}
                    <div className="grid grid-cols-6 gap-1">
                      {SIZES.map((sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setSizeById((p) => ({ ...p, [item.id]: sz }))}
                          className="min-h-[30px] text-[10px] font-bold border cursor-pointer"
                          style={{
                            backgroundColor: activeSize === sz ? '#0C0C0C' : '#F4F4F0',
                            color: activeSize === sz ? '#F4F4F0' : '#0C0C0C',
                            borderColor: '#0C0C0C',
                          }}
                        >
                          {sz}
                        </button>
                      ))}
                    </div>

                    <div className="text-[10.5px] font-bold" style={{ color: remStock <= 2 ? '#FF4F00' : '#0C0C0C' }}>
                      {remStock === 0 ? 'OUT OF STOCK IN BAG' : remStock <= 2 ? `LOW STOCK: ${remStock} LEFT` : `${remStock} in stock (${activeSize})`}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={remStock === 0}
                  onClick={() => addToBag(item)}
                  className="w-full min-h-[44px] border-t-2 border-[#0C0C0C] bg-[#0C0C0C] hover:bg-[#FF4F00] hover:text-[#0C0C0C] text-[#F4F4F0] text-xs font-black uppercase cursor-pointer disabled:opacity-40 transition-colors"
                >
                  {remStock === 0 ? 'Sold Out' : `Add ${activeSize} to Bag`}
                </button>
              </div>
            );
          })}
        </div>

        {/* Saved Orders Receipt Log */}
        {orders.length > 0 && (
          <div className="p-4 border-2 border-[#0C0C0C] bg-white space-y-2">
            <div className="text-xs font-black uppercase">Saved Drop Receipts ({orders.length})</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {orders.map((ord) => (
                <div key={ord.id} className="p-3 border border-[#0C0C0C] bg-[#F4F4F0] text-xs">
                  <div className="flex justify-between font-black">
                    <span>{ord.id} · {ord.customer}</span>
                    <span>₹{ord.total.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="text-[11px] opacity-75 mt-0.5">
                    {ord.items.map((i) => `${i.qty}× ${i.name} (${i.size})`).join(', ')}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55">
          <div className="w-full max-w-md bg-[#F4F4F0] border-2 border-[#0C0C0C] p-5 space-y-3">
            <div className="flex items-center justify-between border-b-2 border-[#0C0C0C] pb-2">
              <h3 className="font-black text-sm uppercase">Garment Measurements (Inches)</h3>
              <button type="button" onClick={() => setSizeGuideOpen(false)} aria-label="Close size guide" className="w-9 h-9 border border-[#0C0C0C] bg-white flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="bg-[#0C0C0C] text-white">
                    <th className="p-2 text-left">Size</th>
                    <th className="p-2 text-left">Chest</th>
                    <th className="p-2 text-left">Length</th>
                    <th className="p-2 text-left">Waist</th>
                  </tr>
                </thead>
                <tbody>
                  {SIZE_CHART.map((r) => (
                    <tr key={r.size} className="border-b border-[#0C0C0C]/20 bg-white">
                      <td className="p-2 font-black">{r.size}</td>
                      <td className="p-2">{r.chest}</td>
                      <td className="p-2">{r.length}</td>
                      <td className="p-2">{r.waist}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Slide-Over Bag Drawer */}
      {bagOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/55">
          <div className="w-full max-w-md h-full overflow-y-auto bg-[#F4F4F0] border-l-2 border-[#0C0C0C] p-5 space-y-4">
            <div className="flex items-center justify-between border-b-2 border-[#0C0C0C] pb-3">
              <h3 className="font-black text-base uppercase">Drop Bag ({bagTotals.count})</h3>
              <button type="button" onClick={() => setBagOpen(false)} aria-label="Close bag" className="min-w-[40px] min-h-[40px] border-2 border-[#0C0C0C] bg-white flex items-center justify-center cursor-pointer"><X className="w-4 h-4" /></button>
            </div>

            {/* Free Shipping Progress Bar */}
            <div className="p-3 border border-[#0C0C0C] bg-white space-y-1.5 text-[11px]">
              <div className="flex items-center gap-1.5 font-bold">
                <Truck className="w-3.5 h-3.5 text-[#FF4F00]" />
                {bagTotals.remainingForFreeShip === 0 && bagTotals.subtotal > 0
                  ? 'Free Express Dispatch Unlocked!'
                  : `Add ₹${bagTotals.remainingForFreeShip.toLocaleString('en-IN')} for Free Dispatch`}
              </div>
              <div className="w-full h-2 bg-[#E4E4DE] border border-[#0C0C0C]">
                <div className="h-full bg-[#FF4F00] transition-all" style={{ width: `${bagTotals.shipProgress}%` }} />
              </div>
            </div>

            {bag.length === 0 ? (
              <p className="text-xs text-center py-8 opacity-70">Bag is empty.</p>
            ) : (
              <div className="space-y-2">
                {bag.map((b) => (
                  <div key={b.uid} className="p-3 border border-[#0C0C0C] bg-white flex items-start justify-between gap-2 text-xs">
                    <div>
                      <div className="font-black uppercase">{b.name}</div>
                      <div className="text-[11px] opacity-70">{b.size} · {b.color}</div>
                      <div className="font-bold mt-1">₹{(b.price * b.qty).toLocaleString('en-IN')}</div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button type="button" onClick={() => updateBagQty(b.uid, -1)} className="w-8 h-8 border border-[#0C0C0C] flex items-center justify-center cursor-pointer" aria-label="Decrease"><Minus className="w-3 h-3" /></button>
                      <span className="w-5 text-center font-bold">{b.qty}</span>
                      <button type="button" onClick={() => updateBagQty(b.uid, 1)} className="w-8 h-8 border border-[#0C0C0C] bg-[#FF4F00] flex items-center justify-center cursor-pointer" aria-label="Increase"><Plus className="w-3 h-3" /></button>
                      <button type="button" onClick={() => updateBagQty(b.uid, -b.qty)} className="w-8 h-8 text-rose-700 flex items-center justify-center cursor-pointer" aria-label="Remove"><Trash2 className="w-3.5 h-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <form onSubmit={handleApplyPromo} className="flex gap-2 text-xs">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 opacity-60" />
                <input type="text" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} placeholder="Code DROP10" className="w-full min-h-[40px] pl-8 pr-3 border border-[#0C0C0C] bg-white uppercase" />
              </div>
              <button type="submit" className="min-h-[40px] px-4 bg-[#0C0C0C] text-white font-bold uppercase cursor-pointer">Apply</button>
            </form>
            {promoMsg && <p className="text-[11px] text-[#FF4F00] font-bold">{promoMsg}</p>}
            {appliedPromo && (
              <div className="text-[11px] font-bold flex justify-between px-2 py-1 bg-white border border-[#0C0C0C]">
                <span className="inline-flex items-center gap-1"><Check className="w-3 h-3" /> {appliedPromo} (-₹{bagTotals.discount})</span>
                <button type="button" onClick={() => setAppliedPromo('')} className="underline cursor-pointer">Clear</button>
              </div>
            )}

            <div className="p-3 border border-[#0C0C0C] bg-white space-y-1 text-xs">
              <div className="flex justify-between"><span>Subtotal</span><span>₹{bagTotals.subtotal.toLocaleString('en-IN')}</span></div>
              {bagTotals.discount > 0 && <div className="flex justify-between text-[#FF4F00]"><span>DROP10</span><span>-₹{bagTotals.discount.toLocaleString('en-IN')}</span></div>}
              <div className="flex justify-between"><span>Shipping</span><span>{bagTotals.shipping === 0 ? 'FREE' : `₹${bagTotals.shipping}`}</span></div>
              <div className="pt-1.5 border-t border-[#0C0C0C] flex justify-between font-black text-sm"><span>TOTAL</span><span>₹{bagTotals.total.toLocaleString('en-IN')}</span></div>
            </div>

            <form onSubmit={handleCheckout} className="space-y-2 text-xs">
              <input type="text" value={customerName} onChange={(e) => setCustomerName(e.target.value)} placeholder="Recipient Name" className="w-full min-h-[42px] px-3 border border-[#0C0C0C] bg-white" />
              {err && <p className="text-xs font-bold text-[#FF4F00]">{err}</p>}
              <button type="submit" className="w-full min-h-[46px] bg-[#0C0C0C] hover:bg-[#FF4F00] hover:text-[#0C0C0C] text-white font-black uppercase cursor-pointer">
                Complete Simulated Checkout · ₹{bagTotals.total.toLocaleString('en-IN')}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default KineticDropDemo;
