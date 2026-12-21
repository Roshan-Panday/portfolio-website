import React, { useState, useMemo } from 'react';
import {
  Sparkles,
  ShoppingBag,
  ArrowUpRight,
  Copy,
  Check,
  Printer,
  Send,
  X,
  Download,
  LockOpen,
} from 'lucide-react';
import { useDemoStorage, copyText } from '../DemoStageShell';

const BIO_LINKS = [
  { id: 'yt', title: 'Watch: 48 Hours Shooting Analog Film in Shillong', tag: 'YouTube · 18m', badge: 'New Drop' },
  { id: 'ig', title: 'Daily Color Grading & Studio Desk Setup', tag: 'Instagram · @mila.wav', badge: '214K' },
  { id: 'pod', title: 'Creative Freelance Pricing Breakdown (Ep. 19)', tag: 'Audio Notes', badge: 'Listen' },
  { id: 'kit', title: '2026 Camera Bag & Lighting Gear List', tag: 'Gear Guide', badge: 'PDF' },
];

const SHOP_PRODUCTS = [
  {
    id: 'film-presets',
    title: 'Warm Analog Film Lightroom Presets (12x)',
    format: '.XMP + Mobile DNG',
    priceINR: 899,
    recipePreview: 'Highlights -28 | Shadows +18 | Warm Temp +12 | Grain 24/35/42 | Portra-style split tone.',
  },
  {
    id: 'monsoon-luts',
    title: 'Monsoon Teal & Peach Cinema LUTs',
    format: '.CUBE (Rec.709 + S-Log3)',
    priceINR: 1299,
    recipePreview: '3D LUT Pack: Monsoon_01_Soft.cube, Monsoon_02_NeonDusk.cube, SkinProtect_Curve.cube.',
  },
  {
    id: 'notion-sprint',
    title: 'Creator Brand Sprint Notion OS',
    format: 'Duplicate Link + Rate Sheet',
    priceINR: 599,
    recipePreview: 'Includes Deliverable Tracker, Invoice Reminder Checklist, and Usage-Rights Calculator.',
  },
];

function PolaroidCreatorSVG() {
  return (
    <svg viewBox="0 0 130 148" className="w-28 h-32 shrink-0 rotate-[-3deg]" aria-hidden="true">
      <rect x="4" y="4" width="122" height="140" rx="10" fill="#FFFFFF" stroke="#241B29" strokeWidth="2.5" />
      <rect x="13" y="13" width="104" height="96" rx="6" fill="#C9B6FF" />
      <circle cx="65" cy="52" r="22" fill="#FFBE98" />
      <path d="M36 109 Q36 78 65 78 Q94 78 94 109 Z" fill="#FF4D8D" />
      <circle cx="96" cy="28" r="8" fill="#FFFDF9" opacity="0.85" />
      <text x="65" y="130" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#241B29" fontFamily="monospace">
        @mila.wav
      </text>
    </svg>
  );
}

export function MilaWavDemo() {
  const [tab, setTab] = useState('mediakit'); // 'bio' | 'mediakit' | 'shop'
  const [reels, setReels] = useDemoStorage('milawav_reels', 1);
  const [stories, setStories] = useDemoStorage('milawav_stories', 2);
  const [ytIntegrations, setYtIntegrations] = useDemoStorage('milawav_yt', 1);
  const [usageRights, setUsageRights] = useDemoStorage('milawav_usage', true);
  const [exclusivity, setExclusivity] = useDemoStorage('milawav_excl', false);
  const [copiedPitch, setCopiedPitch] = useState(false);

  const [shopCart, setShopCart] = useDemoStorage('milawav_cart', ['film-presets']);
  const [unlockedIds, setUnlockedIds] = useDemoStorage('milawav_unlocked', []);
  const [activePreviewId, setActivePreviewId] = useState(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [brandName, setBrandName] = useState('');
  const [brandEmail, setBrandEmail] = useState('');
  const [campaignBrief, setCampaignBrief] = useState('');
  const [inquiryErr, setInquiryErr] = useState('');
  const [inquiries, setInquiries] = useDemoStorage('milawav_inquiries', []);

  const mediaQuote = useMemo(() => {
    const base = reels * 28000 + stories * 9500 + ytIntegrations * 42000;
    const usageAdd = usageRights ? Math.round(base * 0.3) : 0;
    const exclAdd = exclusivity ? Math.round(base * 0.25) : 0;
    const totalINR = base + usageAdd + exclAdd;
    const totalUSD = Math.round(totalINR / 84);
    return { base, usageAdd, exclAdd, totalINR, totalUSD };
  }, [reels, stories, ytIntegrations, usageRights, exclusivity]);

  const pitchSummary = useMemo(
    () =>
      [
        `MILA.WAV — 2026 BRAND SPONSORSHIP QUOTE`,
        `Reach: 214K IG · 148K YT (Avg 6.4% ER)`,
        `Deliverables: ${reels} IG Reel(s), ${stories} Story Set(s), ${ytIntegrations} YT Integration(s)`,
        `Paid Usage Rights (90d): ${usageRights ? 'Included (+30%)' : 'No'}`,
        `Category Exclusivity (30d): ${exclusivity ? 'Included (+25%)' : 'No'}`,
        `Total Quote: ₹${mediaQuote.totalINR.toLocaleString('en-IN')} (~$${mediaQuote.totalUSD.toLocaleString('en-US')} USD)`,
      ].join('\n'),
    [reels, stories, ytIntegrations, usageRights, exclusivity, mediaQuote]
  );

  const handleCopyPitch = async () => {
    const ok = await copyText(pitchSummary);
    if (ok) {
      setCopiedPitch(true);
      setTimeout(() => setCopiedPitch(false), 2000);
    }
  };

  const shopTotalINR = useMemo(
    () =>
      shopCart.reduce((s, id) => s + (SHOP_PRODUCTS.find((p) => p.id === id)?.priceINR || 0), 0),
    [shopCart]
  );

  const handleUnlockShop = () => {
    if (shopCart.length === 0) return;
    setUnlockedIds((prev) => Array.from(new Set([...prev, ...shopCart])));
    setActivePreviewId(shopCart[0]);
    setShopCart([]);
  };

  const handleSendCollab = (e) => {
    e.preventDefault();
    if (!brandName.trim()) {
      setInquiryErr('Enter your brand or agency name.');
      return;
    }
    if (!brandEmail.trim() || !brandEmail.includes('@')) {
      setInquiryErr('Enter a valid work email address.');
      return;
    }
    if (campaignBrief.trim().length < 8) {
      setInquiryErr('Add a short campaign timeline or product note.');
      return;
    }
    setInquiryErr('');
    setInquiries((prev) => [
      {
        id: `MW-${Math.floor(100 + Math.random() * 899)}`,
        brand: brandName.trim(),
        email: brandEmail.trim(),
        brief: campaignBrief.trim(),
        quotedINR: mediaQuote.totalINR,
      },
      ...prev,
    ]);
    setBrandName('');
    setBrandEmail('');
    setCampaignBrief('');
  };

  return (
    <div
      className="demo-milawav min-h-full w-full overflow-x-hidden pb-12"
      style={{
        backgroundColor: '#FDF6F2',
        color: '#241B29',
        fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      }}
    >
      {/* Magazine Pop Header */}
      <header className="px-4 sm:px-8 py-5 border-b border-[#241B29]/10 bg-white/80">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <PolaroidCreatorSVG />
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#C9B6FF] text-[#241B29]">
                <Sparkles className="w-3 h-3" /> Film · Color · Tech Lifestyle
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Mila Wav</h1>
              <p className="text-xs opacity-75">Mumbai / Goa · 362K Combined Audience · 6.4% Avg ER</p>
              <button
                type="button"
                onClick={() => setDrawerOpen(true)}
                className="min-h-[38px] px-4 py-1.5 rounded-full text-xs font-bold text-white cursor-pointer inline-flex items-center gap-1.5"
                style={{ backgroundColor: '#FF4D8D' }}
              >
                <Send className="w-3.5 h-3.5" /> Brand Collab Inquiry ({inquiries.length})
              </button>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-[#F5EAE3] p-1.5 rounded-2xl">
            {[
              { id: 'bio', label: 'Bio / Links' },
              { id: 'mediakit', label: 'Media Kit Calc' },
              { id: 'shop', label: 'Digital Shop' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className="min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-bold cursor-pointer transition-colors"
                style={{
                  backgroundColor: tab === t.id ? '#241B29' : 'transparent',
                  color: tab === t.id ? '#FDF6F2' : '#241B29',
                }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-8 pt-6">
        {tab === 'bio' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {BIO_LINKS.map((lnk) => (
              <button
                key={lnk.id}
                type="button"
                onClick={() => setTab('shop')}
                className="p-4 rounded-3xl border-2 border-[#241B29]/15 bg-white hover:border-[#FF4D8D] text-left flex items-center justify-between gap-3 cursor-pointer transition-colors"
              >
                <div className="space-y-1 min-w-0">
                  <span className="inline-block px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFBE98]">
                    {lnk.badge}
                  </span>
                  <div className="font-bold text-sm leading-snug">{lnk.title}</div>
                  <div className="text-xs opacity-65">{lnk.tag}</div>
                </div>
                <ArrowUpRight className="w-5 h-5 text-[#FF4D8D] shrink-0" />
              </button>
            ))}
          </div>
        )}

        {tab === 'mediakit' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 p-5 rounded-3xl bg-white border border-[#241B29]/12 space-y-4">
              <h2 className="text-xl font-extrabold">Sponsorship Package Calculator</h2>

              {[
                { label: 'Instagram Reel (60s + Story Link)', val: reels, set: setReels, rate: 28000 },
                { label: 'Story Frame Set (3 Frames)', val: stories, set: setStories, rate: 9500 },
                { label: 'YouTube Dedicated Integration', val: ytIntegrations, set: setYtIntegrations, rate: 42000 },
              ].map((row) => (
                <div key={row.label} className="p-3.5 rounded-2xl bg-[#FDF6F2] flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-xs sm:text-sm">{row.label}</div>
                    <div className="text-[11px] opacity-70">₹{row.rate.toLocaleString('en-IN')} each</div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button type="button" onClick={() => row.set((v) => Math.max(0, v - 1))} className="w-9 h-9 rounded-full bg-white border font-bold cursor-pointer">-</button>
                    <span className="w-6 text-center font-extrabold text-sm">{row.val}</span>
                    <button type="button" onClick={() => row.set((v) => Math.min(6, v + 1))} className="w-9 h-9 rounded-full bg-[#C9B6FF] font-bold cursor-pointer">+</button>
                  </div>
                </div>
              ))}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <label className="p-3.5 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer bg-[#FDF6F2]">
                  <span className="font-bold">Paid Usage Rights (+30%)</span>
                  <input type="checkbox" checked={usageRights} onChange={(e) => setUsageRights(e.target.checked)} className="w-4 h-4 accent-[#FF4D8D]" />
                </label>
                <label className="p-3.5 rounded-2xl border flex items-center justify-between gap-2 cursor-pointer bg-[#FDF6F2]">
                  <span className="font-bold">30d Exclusivity (+25%)</span>
                  <input type="checkbox" checked={exclusivity} onChange={(e) => setExclusivity(e.target.checked)} className="w-4 h-4 accent-[#FF4D8D]" />
                </label>
              </div>
            </div>

            <div className="lg:col-span-5 p-5 rounded-3xl bg-[#241B29] text-[#FDF6F2] space-y-4">
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#FFBE98]">
                Live Brand Quote
              </div>
              <div className="text-3xl font-extrabold">
                ₹{mediaQuote.totalINR.toLocaleString('en-IN')}
                <span className="text-sm font-normal opacity-75 ml-2">(~${mediaQuote.totalUSD.toLocaleString('en-US')})</span>
              </div>
              <div className="space-y-1 text-xs opacity-85 border-t border-white/15 pt-3">
                <div className="flex justify-between"><span>Base Deliverables</span><span>₹{mediaQuote.base.toLocaleString('en-IN')}</span></div>
                {usageRights && <div className="flex justify-between"><span>Paid Usage Rights</span><span>+₹{mediaQuote.usageAdd.toLocaleString('en-IN')}</span></div>}
                {exclusivity && <div className="flex justify-between"><span>Category Exclusivity</span><span>+₹{mediaQuote.exclAdd.toLocaleString('en-IN')}</span></div>}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyPitch}
                  className="min-h-[42px] px-3 rounded-xl bg-white text-[#241B29] text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {copiedPitch ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedPitch ? 'Copied' : 'Copy Pitch'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="min-h-[42px] px-3 rounded-xl bg-[#FF4D8D] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print PDF
                </button>
              </div>
            </div>
          </div>
        )}

        {tab === 'shop' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {SHOP_PRODUCTS.map((p) => {
                const inCart = shopCart.includes(p.id);
                const isUnlocked = unlockedIds.includes(p.id);
                return (
                  <div key={p.id} className="p-4 rounded-3xl bg-white border border-[#241B29]/12 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#C9B6FF]">
                        {p.format}
                      </span>
                      <h3 className="font-extrabold text-sm">{p.title}</h3>
                      <div className="text-base font-extrabold text-[#FF4D8D]">₹{p.priceINR}</div>
                    </div>

                    {isUnlocked ? (
                      <button
                        type="button"
                        onClick={() => setActivePreviewId(p.id)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <LockOpen className="w-3.5 h-3.5" /> Open Pack
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setShopCart((prev) =>
                            prev.includes(p.id) ? prev.filter((x) => x !== p.id) : [...prev, p.id]
                          )
                        }
                        className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer"
                        style={{
                          backgroundColor: inCart ? '#241B29' : '#FFBE98',
                          color: inCart ? '#FDF6F2' : '#241B29',
                        }}
                      >
                        {inCart ? 'In Bag ✓' : 'Add to Bag'}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="lg:col-span-4 p-5 rounded-3xl bg-white border border-[#241B29]/12 space-y-3">
              <div className="flex items-center justify-between font-extrabold text-sm">
                <span className="inline-flex items-center gap-1.5"><ShoppingBag className="w-4 h-4 text-[#FF4D8D]" /> Digital Bag</span>
                <span>₹{shopTotalINR}</span>
              </div>
              <button
                type="button"
                disabled={shopCart.length === 0}
                onClick={handleUnlockShop}
                className="w-full min-h-[44px] rounded-xl bg-[#FF4D8D] text-white text-xs font-bold cursor-pointer disabled:opacity-40"
              >
                Instant Demo Unlock ({shopCart.length})
              </button>

              {activePreviewId && (
                <div className="p-3 rounded-2xl bg-[#FDF6F2] border border-[#FF4D8D]/40 text-xs space-y-1.5">
                  <div className="font-bold inline-flex items-center gap-1 text-[#FF4D8D]">
                    <Download className="w-3.5 h-3.5" /> Unlocked Preview
                  </div>
                  <p>{SHOP_PRODUCTS.find((p) => p.id === activePreviewId)?.recipePreview}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Brand Collab Inquiry Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="w-full max-w-md h-full overflow-y-auto p-5 space-y-4 bg-[#FDF6F2] text-[#241B29]">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-lg font-extrabold">Brand Collab Inquiry</h3>
              <button type="button" onClick={() => setDrawerOpen(false)} aria-label="Close inquiry drawer" className="min-w-[40px] min-h-[40px] rounded-full border bg-white flex items-center justify-center cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSendCollab} className="space-y-2.5 text-xs">
              <input type="text" value={brandName} onChange={(e) => setBrandName(e.target.value)} placeholder="Brand / Agency Name" className="w-full min-h-[44px] px-3 rounded-xl border bg-white" />
              <input type="email" value={brandEmail} onChange={(e) => setBrandEmail(e.target.value)} placeholder="Work Email" className="w-full min-h-[44px] px-3 rounded-xl border bg-white" />
              <textarea rows={3} value={campaignBrief} onChange={(e) => setCampaignBrief(e.target.value)} placeholder="Campaign deliverables & target launch week" className="w-full p-3 rounded-xl border bg-white resize-none" />
              {inquiryErr && <p className="text-rose-600 font-semibold">{inquiryErr}</p>}
              <button type="submit" className="w-full min-h-[44px] rounded-xl bg-[#FF4D8D] text-white font-bold uppercase cursor-pointer">
                Send Inquiry (Est. ₹{mediaQuote.totalINR.toLocaleString('en-IN')})
              </button>
            </form>

            {inquiries.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-xs font-bold uppercase opacity-70">Sent Inquiries ({inquiries.length})</div>
                {inquiries.map((inq) => (
                  <div key={inq.id} className="p-3 rounded-2xl bg-white border text-xs space-y-1">
                    <div className="flex justify-between font-bold"><span>{inq.id} · {inq.brand}</span><span>₹{inq.quotedINR.toLocaleString('en-IN')}</span></div>
                    <div className="opacity-75">{inq.brief}</div>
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

export default MilaWavDemo;
