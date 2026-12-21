import React, { useState } from 'react';

/**
 * Case-sensitive registry of dedicated cover image files present in `public/assets/showcase/`.
 * Verified against disk: currently empty `{}` so zero broken 404 requests are issued.
 * When adding a verified file on disk (e.g. `kumo-retreat.webp`), add `'kumo-retreat': 'kumo-retreat.webp'`.
 */
export const SHOWCASE_COVER_FILES = {};

const COVER_ALIAS_MAP = {
  'hotel-booking': 'devgarh-house',
  'devgarh-house': 'devgarh-house',
  'boutique-hotel': 'kumo-retreat',
  'kumo-retreat': 'kumo-retreat',
  'bunkhaus-09': 'bunkhaus-09',
  'rafting-adventure': 'deodar-ridge',
  'deodar-ridge': 'deodar-ridge',
  'bakery-restaurant': 'miel-and-crumb',
  'miel-and-crumb': 'miel-and-crumb',
  'feliciano-restaurant': 'noir-table',
  'noir-table': 'noir-table',
  'juris-global-legal': 'juris-global',
  'law-firm': 'juris-global',
  'tadka-rush': 'tadka-rush',
  'barber-salon': 'kora-studio',
  'kora-studio': 'kora-studio',
  'arena-x': 'arena-x',
  'healthcare-clinic': 'pulse-care',
  'pulse-care': 'pulse-care',
  'mila-wav': 'mila-wav',
  'streetwear-drop': 'kinetic-drop',
  'kinetic-drop': 'kinetic-drop',
};

export function resolveShowcaseCoverUrl(demo) {
  if (!demo) return null;
  const keys = [demo.id, demo.slug, COVER_ALIAS_MAP[demo.id], COVER_ALIAS_MAP[demo.slug]].filter(Boolean);
  for (const k of keys) {
    const filename = SHOWCASE_COVER_FILES[k];
    if (filename) {
      const base = import.meta.env.BASE_URL || '/';
      const normalizedBase = base.endsWith('/') ? base : `${base}/`;
      return `${normalizedBase}assets/showcase/${filename}`;
    }
  }
  return null;
}

/**
 * Shared cover renderer: uses dedicated file in `public/assets/showcase/` when present
 * (with edge-to-edge `scale-[1.06]` crop and clean fallback on error), otherwise renders
 * `DemoCardPoster` directly with zero broken network requests.
 */
export function ShowcaseCoverVisual({ demo, className = '' }) {
  const [imgErrored, setImgErrored] = useState(false);
  const coverUrl = resolveShowcaseCoverUrl(demo);

  if (coverUrl && !imgErrored) {
    return (
      <div className={`w-full h-full overflow-hidden relative ${className}`}>
        <img
          src={coverUrl}
          alt={demo.title || 'Showcase cover'}
          loading="lazy"
          decoding="async"
          onError={() => setImgErrored(true)}
          className="object-cover object-center w-full h-full scale-[1.06]"
        />
      </div>
    );
  }

  return <DemoCardPoster demo={demo} className={className} />;
}

/**
 * Pure HTML/CSS + inline SVG art-directed poster cards.
 * Zero external image URLs, zero gaming artwork leaks.
 */
export function DemoCardPoster({ demo = {}, className = '' }) {
  const id = demo.id || demo.slug || '';
  const title = demo.title || 'Interactive Build';
  const accent = demo.themeColor || '#38BDF8';
  const chips = (demo.featureChips || demo.features || demo.tech || []).slice(0, 2);

  // 1. KUMO RETREAT — Chalk #F2F1EC, deep moss #2C3A32, cedar #8E6C52
  if (id === 'boutique-hotel' || id === 'kumo-retreat') {
    return (
      <div
        className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`}
        style={{ background: '#F2F1EC', color: '#2C3A32', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}
      >
        <div
          className="absolute inset-0 pointer-events-none opacity-45"
          style={{
            backgroundImage: 'linear-gradient(to right, #C9C4B8 1px, transparent 1px), linear-gradient(to bottom, #C9C4B8 1px, transparent 1px)',
            backgroundSize: '26px 26px',
          }}
        />
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] uppercase tracking-[0.22em] font-mono" style={{ color: '#8E6C52' }}>
            Wayanad · 1,120m Mist
          </div>
          <div className="text-base sm:text-lg font-bold tracking-tight leading-tight">KUMO RETREAT</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="px-2 py-0.5 text-[9px] font-mono border" style={{ borderColor: '#2C3A32', backgroundColor: '#2C3A32', color: '#F2F1EC' }}>
              Day / Night
            </span>
            <span className="px-2 py-0.5 text-[9px] font-mono border" style={{ borderColor: '#8E6C52', color: '#2C3A32' }}>
              3 Villas
            </span>
          </div>
        </div>
        <svg viewBox="0 0 130 110" className="w-24 sm:w-28 h-24 shrink-0 relative z-10" aria-hidden="true">
          <path d="M0 92 Q32 72 68 84 T130 78 L130 110 L0 110 Z" fill="#DCD8CF" />
          <path d="M0 98 Q42 82 86 94 T130 90 L130 110 L0 110 Z" fill="#2C3A32" opacity="0.16" />
          <circle cx="94" cy="28" r="13" fill="#DCD8CF" />
          <rect x="28" y="48" width="70" height="38" fill="#F2F1EC" stroke="#2C3A32" strokeWidth="1.5" />
          <path d="M20 48 L63 30 L106 48 Z" fill="#2C3A32" />
          <rect x="44" y="56" width="16" height="30" fill="#8E6C52" />
          <rect x="66" y="56" width="20" height="16" fill="#DCD8CF" stroke="#2C3A32" strokeWidth="1" />
        </svg>
      </div>
    );
  }

  // 2. BUNKHAUS 09 — Off-white #FFFDF5, jet ink #111111, acid lime #C8FF3E, cobalt #2552FF
  if (id === 'bunkhaus-09') {
    return (
      <div
        className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`}
        style={{ background: '#FFFDF5', color: '#111111', fontFamily: "'Space Grotesk', system-ui, sans-serif" }}
      >
        <div
          className="absolute top-2.5 right-3 px-2 py-0.5 text-[8.5px] font-black uppercase border-2 border-[#111111] -rotate-3"
          style={{ backgroundColor: '#C8FF3E', boxShadow: '2px 2px 0 #111111' }}
        >
          GOA · ANJUNA
        </div>
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="inline-block px-1.5 py-0.5 text-[9px] font-black uppercase bg-[#2552FF] text-white">
            CO-LIVE + HOSTEL
          </div>
          <div className="text-lg sm:text-xl font-black uppercase tracking-tight leading-none">BUNKHAUS 09</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="px-2 py-0.5 text-[9px] font-bold border-2 border-[#111111] bg-[#C8FF3E]">Bunk Picker</span>
            <span className="px-2 py-0.5 text-[9px] font-bold border-2 border-[#111111] bg-white">QR Pass</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-20 shrink-0 relative z-10 mt-3" aria-hidden="true">
          <rect x="10" y="14" width="90" height="74" fill="#FFFFFF" stroke="#111111" strokeWidth="3" />
          <rect x="18" y="24" width="32" height="20" fill="#C8FF3E" stroke="#111111" strokeWidth="2.5" />
          <rect x="58" y="24" width="32" height="20" fill="#2552FF" stroke="#111111" strokeWidth="2.5" />
          <rect x="18" y="54" width="32" height="20" fill="#FFFDF5" stroke="#111111" strokeWidth="2.5" />
          <rect x="58" y="54" width="32" height="20" fill="#C8FF3E" stroke="#111111" strokeWidth="2.5" />
        </svg>
      </div>
    );
  }

  // 3. DEODAR RIDGE — Pine #172721, parchment #EFE8DA, river slate #426872, burnt copper #C86A3B
  if (id === 'rafting-adventure' || id === 'deodar-ridge') {
    return (
      <div
        className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`}
        style={{ background: 'linear-gradient(135deg, #172721 0%, #1F352D 100%)', color: '#EFE8DA', fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        <svg viewBox="0 0 320 140" className="absolute inset-0 w-full h-full opacity-25 pointer-events-none" aria-hidden="true">
          <path d="M-10 110 Q70 70 150 95 T330 75" fill="none" stroke="#EFE8DA" strokeWidth="1" />
          <path d="M-10 125 Q80 85 160 110 T330 92" fill="none" stroke="#426872" strokeWidth="1.5" />
          <path d="M180 15 Q230 35 285 18" fill="none" stroke="#C86A3B" strokeWidth="1" />
        </svg>
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] font-mono uppercase tracking-[0.2em]" style={{ color: '#C86A3B' }}>
            Rishikesh · Shivpuri Bend
          </div>
          <div className="text-base sm:text-xl font-bold leading-tight">DEODAR RIDGE</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5 font-sans">
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-sm" style={{ backgroundColor: '#C86A3B', color: '#172721' }}>Grade II–IV</span>
            <span className="px-2 py-0.5 text-[9px] rounded-sm border border-[#EFE8DA]/30 text-[#EFE8DA]">A-Frame Cabins</span>
          </div>
        </div>
        <svg viewBox="0 0 120 100" className="w-24 sm:w-28 h-24 shrink-0 relative z-10" aria-hidden="true">
          <polygon points="10,74 42,24 74,74" fill="#2A443A" stroke="#EFE8DA" strokeWidth="1.2" />
          <polygon points="46,74 78,18 112,74" fill="#172721" stroke="#C86A3B" strokeWidth="1.5" />
          <polygon points="69,74 78,48 87,74" fill="#C86A3B" />
          <path d="M8 82 Q36 74 64 82 T114 82" stroke="#426872" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M14 90 Q42 84 70 90 T112 90" stroke="#EFE8DA" strokeWidth="1.2" fill="none" opacity="0.65" />
        </svg>
      </div>
    );
  }

  // 4. DEVGARH HOUSE — Warm ivory #F8F4EC, espresso #221914, brushed brass #B08D57
  if (id === 'hotel-booking' || id === 'devgarh-house') {
    return (
      <div
        className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`}
        style={{ background: 'linear-gradient(135deg, #F8F4EC 0%, #EFE6D5 100%)', color: '#221914', fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        <div className="absolute inset-2 border pointer-events-none" style={{ borderColor: 'rgba(176, 141, 87, 0.45)' }} />
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] uppercase tracking-[0.2em] font-sans font-semibold" style={{ color: '#8C6A3A' }}>
            Udaipur · Heritage Palace
          </div>
          <div className="text-base sm:text-xl font-bold leading-tight">DEVGARH HOUSE</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="px-2 py-0.5 text-[9px] font-sans font-semibold rounded-sm" style={{ backgroundColor: '#221914', color: '#F8F4EC' }}>4 Lake Suites</span>
            <span className="px-2 py-0.5 text-[9px] font-sans border rounded-sm" style={{ borderColor: '#B08D57', color: '#221914' }}>ROYAL10</span>
          </div>
        </div>
        <svg viewBox="0 0 124 110" className="w-24 sm:w-28 h-24 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="112" height="94" rx="4" fill="#EFE6D5" stroke="#B08D57" strokeWidth="1.5" />
          <path d="M18 82 L18 46 Q18 28 40 24 Q62 28 62 46 L62 82 Z" fill="#221914" />
          <path d="M64 82 L64 46 Q64 28 86 24 Q108 28 108 46 L108 82 Z" fill="#221914" />
          <circle cx="40" cy="48" r="7" fill="#B08D57" opacity="0.88" />
          <circle cx="86" cy="48" r="7" fill="#B08D57" opacity="0.88" />
          <rect x="14" y="84" width="96" height="12" fill="#DCE6EB" stroke="#B08D57" strokeWidth="1" />
          <path d="M22 90 Q46 86 68 90 T102 90" stroke="#B08D57" strokeWidth="1.2" fill="none" />
        </svg>
      </div>
    );
  }

  // 5. MIEL & CRUMB — Buttercream #FFF8EE, cocoa #332018, berry #B83B5E, sage #738C78
  if (id === 'bakery-restaurant' || id === 'miel-and-crumb') {
    return (
      <div
        className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`}
        style={{ background: '#FFF8EE', color: '#332018', fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        <div className="absolute inset-2 rounded-xl border border-dashed pointer-events-none" style={{ borderColor: '#B83B5E' }} />
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] font-sans uppercase tracking-[0.2em] font-semibold" style={{ color: '#738C78' }}>
            French Patisserie · Bandra
          </div>
          <div className="text-base sm:text-xl font-bold leading-tight">MIEL &amp; CRUMB</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5 font-sans">
            <span className="px-2 py-0.5 text-[9px] font-semibold rounded-full" style={{ backgroundColor: '#B83B5E', color: '#FFF8EE' }}>Cake Studio</span>
            <span className="px-2 py-0.5 text-[9px] font-semibold rounded-full" style={{ backgroundColor: '#738C78', color: '#FFF8EE' }}>Eggless/Vegan</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <path d="M18 86 L18 42 Q18 14 55 14 Q92 14 92 42 L92 86 Z" fill="#FFFDF9" stroke="#B83B5E" strokeWidth="1.6" />
          <path d="M30 66 Q42 52 55 56 Q68 52 80 66 Q68 74 55 70 Q42 74 30 66 Z" fill="#E6B27E" stroke="#332018" strokeWidth="1.5" />
          <path d="M44 56 L46 69 M55 55 L55 70 M66 56 L64 69" stroke="#332018" strokeWidth="1.1" />
          <path d="M55 24 L55 44 M55 32 L47 27 M55 32 L63 27 M55 39 L47 34 M55 39 L63 34" stroke="#738C78" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // 6. NOIR TABLE — Charcoal #141210, warm linen #ECE5D8, oxblood #6E2424, aged gold #C6A464
  if (id === 'feliciano-restaurant' || id === 'noir-table') {
    return (
      <div
        className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`}
        style={{ background: 'linear-gradient(145deg, #141210 0%, #1E1815 100%)', color: '#ECE5D8', fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        <div className="absolute inset-2 border pointer-events-none" style={{ borderColor: 'rgba(198, 164, 100, 0.35)' }} />
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] font-mono uppercase tracking-[0.2em]" style={{ color: '#C6A464' }}>
            Tasting Room · Mumbai
          </div>
          <div className="text-base sm:text-xl font-bold leading-tight">NOIR TABLE</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5 font-sans">
            <span className="px-2 py-0.5 text-[9px] font-semibold" style={{ backgroundColor: '#6E2424', color: '#ECE5D8' }}>7-Course Menu</span>
            <span className="px-2 py-0.5 text-[9px] border" style={{ borderColor: '#C6A464', color: '#C6A464' }}>Floor Map</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <path d="M16 88 L16 38 Q16 14 55 14 Q94 14 94 38 L94 88" fill="none" stroke="#C6A464" strokeWidth="1.2" opacity="0.6" />
          <circle cx="44" cy="54" r="20" fill="#1A1613" stroke="#C6A464" strokeWidth="1.4" />
          <circle cx="44" cy="54" r="12" fill="#6E2424" stroke="#ECE5D8" strokeWidth="0.9" />
          <path d="M74 34 H88 L85 52 Q84 58 81 58 Q78 58 77 52 Z M81 58 V76 M75 76 H87" fill="none" stroke="#C6A464" strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  // 7. JURIS GLOBAL LEGAL SOLUTIONS — Deep walnut/charcoal #161B24, marble cream #ECE7DD, antique brass #B8965A
  if (id === 'juris-global-legal' || id === 'law-firm') {
    return (
      <div
        className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`}
        style={{ background: 'linear-gradient(135deg, #161B24 0%, #1F2633 100%)', color: '#ECE7DD', fontFamily: "'Playfair Display', Georgia, serif" }}
      >
        <div className="absolute inset-2 border pointer-events-none" style={{ borderColor: 'rgba(184, 150, 90, 0.36)' }} />
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] font-mono uppercase tracking-[0.2em]" style={{ color: '#B8965A' }}>
            Corporate &amp; M&amp;A Counsel
          </div>
          <div className="text-base sm:text-lg font-bold leading-tight line-clamp-2">{title}</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5 font-sans">
            <span className="px-2 py-0.5 text-[9px] font-semibold" style={{ backgroundColor: '#B8965A', color: '#161B24' }}>Client Portal</span>
            <span className="px-2 py-0.5 text-[9px] border" style={{ borderColor: 'rgba(236, 231, 221, 0.3)', color: '#ECE7DD' }}>Practice Matrix</span>
          </div>
        </div>
        <svg viewBox="0 0 116 100" className="w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <path d="M18 28 L58 14 L98 28 Z" fill="none" stroke="#B8965A" strokeWidth="1.6" />
          <rect x="26" y="32" width="8" height="44" fill="#ECE7DD" opacity="0.22" />
          <rect x="82" y="32" width="8" height="44" fill="#ECE7DD" opacity="0.22" />
          <line x1="58" y1="28" x2="58" y2="76" stroke="#B8965A" strokeWidth="1.8" />
          <line x1="36" y1="42" x2="80" y2="42" stroke="#B8965A" strokeWidth="1.6" />
          <path d="M36 42 L28 58 H44 Z M80 42 L72 58 H88 Z" fill="none" stroke="#ECE7DD" strokeWidth="1.2" />
          <rect x="20" y="78" width="76" height="6" fill="#B8965A" opacity="0.85" />
        </svg>
      </div>
    );
  }

  // Batch 2 Flagship Posters
  if (id === 'tadka-rush') {
    return (
      <div className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`} style={{ background: '#FFF6E5', color: '#171212', fontFamily: "'Space Grotesk', system-ui, sans-serif" }}>
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="inline-block px-1.5 py-0.5 text-[9px] font-black uppercase bg-[#D92B2B] text-[#FFF6E5] border border-[#171212]">HOT TAWA QSR</div>
          <div className="text-lg sm:text-xl font-black uppercase tracking-tight leading-none">TADKA RUSH</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="px-2 py-0.5 text-[9px] font-black border border-[#171212] bg-[#F5A623]">Spice Modal</span>
            <span className="px-2 py-0.5 text-[9px] font-black border border-[#171212] bg-white">Live KOT</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <rect x="10" y="14" width="90" height="72" rx="8" fill="#F5A623" stroke="#171212" strokeWidth="3" />
          <circle cx="55" cy="52" r="24" fill="#FFF6E5" stroke="#171212" strokeWidth="2.5" />
          <path d="M36 56 Q55 36 74 56 Z" fill="#D92B2B" stroke="#171212" strokeWidth="2" />
        </svg>
      </div>
    );
  }

  if (id === 'barber-salon' || id === 'kora-studio') {
    return (
      <div className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`} style={{ background: '#F7F1EB', color: '#2E1F2A', fontFamily: "'Playfair Display', Georgia, serif" }}>
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] font-mono uppercase tracking-[0.2em]" style={{ color: '#6E8075' }}>Salon, Barber &amp; Spa</div>
          <div className="text-base sm:text-xl font-bold leading-tight">KORA STUDIO</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5 font-sans">
            <span className="px-2 py-0.5 text-[9px] font-semibold rounded-full" style={{ backgroundColor: '#2E1F2A', color: '#F7F1EB' }}>Multi-Service</span>
            <span className="px-2 py-0.5 text-[9px] font-semibold rounded-full" style={{ backgroundColor: '#E2B9A6', color: '#2E1F2A' }}>Conflict Lock</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <rect x="14" y="14" width="82" height="72" rx="14" fill="#FFFFFF" stroke="#E2B9A6" strokeWidth="2" />
          <circle cx="44" cy="42" r="14" fill="#E2B9A6" />
          <rect x="26" y="64" width="58" height="10" rx="5" fill="#2E1F2A" />
          <circle cx="76" cy="36" r="8" fill="#6E8075" opacity="0.8" />
        </svg>
      </div>
    );
  }

  if (id === 'arena-x') {
    return (
      <div className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none font-mono gap-2 ${className}`} style={{ background: 'linear-gradient(135deg, #101417 0%, #1D252B 100%)', color: '#E6EEF2' }}>
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] uppercase tracking-[0.2em]" style={{ color: '#00D4B1' }}>PC · Turf · Screening</div>
          <div className="text-lg sm:text-xl font-black tracking-tight">ARENAX</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-sm" style={{ backgroundColor: '#00D4B1', color: '#101417' }}>Seat Map</span>
            <span className="px-2 py-0.5 text-[9px] border rounded-sm" style={{ borderColor: '#F59E0B', color: '#F59E0B' }}>Squad Split</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <rect x="10" y="14" width="90" height="72" rx="4" fill="#101417" stroke="#00D4B1" strokeWidth="1.3" />
          <rect x="20" y="26" width="20" height="16" rx="2" fill="#00D4B1" />
          <rect x="46" y="26" width="20" height="16" rx="2" fill="#1D252B" stroke="#F59E0B" />
          <rect x="72" y="26" width="20" height="16" rx="2" fill="#2A333B" />
          <rect x="20" y="52" width="32" height="20" rx="2" fill="#1D252B" stroke="#00D4B1" />
          <rect x="60" y="52" width="32" height="20" rx="2" fill="#00D4B1" opacity="0.35" stroke="#00D4B1" />
        </svg>
      </div>
    );
  }

  if (id === 'healthcare-clinic' || id === 'pulse-care') {
    return (
      <div className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`} style={{ background: '#F1F5F9', color: '#132A4A', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="text-[9px] font-mono uppercase tracking-[0.2em] font-bold" style={{ color: '#0F766E' }}>Clinic &amp; Counsel Desk</div>
          <div className="text-base sm:text-xl font-extrabold leading-tight">PULSECARE</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-[#0F766E] text-white">Token #14</span>
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-[#132A4A] text-white">Video / Clinic</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <rect x="12" y="14" width="86" height="72" rx="10" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5" />
          <rect x="24" y="26" width="22" height="22" rx="6" fill="#0F766E" />
          <path d="M35 31 V43 M29 37 H41" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="54" y="28" width="32" height="6" rx="3" fill="#132A4A" />
          <rect x="24" y="58" width="62" height="16" rx="6" fill="#F1F5F9" stroke="#0F766E" strokeWidth="1.2" />
        </svg>
      </div>
    );
  }

  if (id === 'mila-wav') {
    return (
      <div className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-2 ${className}`} style={{ background: '#FDF6F2', color: '#241B29', fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif" }}>
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="inline-block px-2 py-0.5 rounded-full text-[9px] font-bold bg-[#C9B6FF]">@mila.wav · Creator</div>
          <div className="text-base sm:text-xl font-extrabold leading-tight">MILA WAV HUB</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-[#FF4D8D] text-white">Rate Calc</span>
            <span className="px-2 py-0.5 text-[9px] font-bold rounded-full bg-[#FFBE98]">LUT Shop</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <rect x="22" y="10" width="66" height="78" rx="8" fill="#FFFFFF" stroke="#241B29" strokeWidth="2" transform="rotate(-4 55 50)" />
          <rect x="30" y="18" width="50" height="48" rx="5" fill="#C9B6FF" transform="rotate(-4 55 50)" />
          <circle cx="55" cy="36" r="11" fill="#FFBE98" />
          <path d="M40 64 Q40 48 55 48 Q70 48 70 64 Z" fill="#FF4D8D" />
        </svg>
      </div>
    );
  }

  if (id === 'streetwear-drop' || id === 'kinetic-drop') {
    return (
      <div className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none font-mono gap-2 ${className}`} style={{ background: '#F4F4F0', color: '#0C0C0C' }}>
        <div className="relative z-10 space-y-1.5 min-w-0 flex-1">
          <div className="inline-block px-1.5 py-0.5 text-[9px] font-black uppercase bg-[#0C0C0C] text-[#FF4F00]">DROP 009 // LIVE</div>
          <div className="text-lg sm:text-xl font-black uppercase tracking-tight leading-none">KINETIC DROP</div>
          <div className="flex flex-wrap items-center gap-1 pt-0.5">
            <span className="px-2 py-0.5 text-[9px] font-black bg-[#FF4F00] border border-[#0C0C0C]">DROP10</span>
            <span className="px-2 py-0.5 text-[9px] font-bold bg-white border border-[#0C0C0C]">Size Guide</span>
          </div>
        </div>
        <svg viewBox="0 0 110 100" className="w-22 sm:w-24 h-22 shrink-0 relative z-10" aria-hidden="true">
          <path d="M24 22 L42 14 Q55 20 68 14 L86 22 L98 40 L84 48 L78 36 L78 86 L32 86 L32 36 L26 48 L12 40 Z" fill="#0C0C0C" stroke="#0C0C0C" strokeWidth="2" />
          <rect x="42" y="42" width="26" height="14" fill="#FF4F00" />
          <rect x="20" y="90" width="70" height="4" fill="#FF4F00" />
        </svg>
      </div>
    );
  }

  // Default smart category poster for all other non-gaming templates & projects
  const isLightVibe = demo.vibe === 'Minimal';
  const cardSurface = isLightVibe ? '#FFFFFF' : '#0B1222';
  const mutedBar = isLightVibe ? '#CBD5E1' : '#1E293B';
  const iconType = demo.iconName || 'Compass';
  const resolvedAccent = demo.color || accent;

  const renderDomainSVG = () => {
    if (iconType === 'Car') {
      return (
        <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
          <path d="M22 56 L32 36 L74 36 L88 52 L92 60 L18 60 Z" fill={resolvedAccent} fillOpacity="0.22" stroke={resolvedAccent} strokeWidth="1.6" />
          <circle cx="34" cy="62" r="8" fill={cardSurface} stroke={resolvedAccent} strokeWidth="2" />
          <circle cx="76" cy="62" r="8" fill={cardSurface} stroke={resolvedAccent} strokeWidth="2" />
        </svg>
      );
    }
    if (iconType === 'Truck') {
      return (
        <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
          <rect x="18" y="28" width="46" height="30" rx="3" fill={resolvedAccent} fillOpacity="0.25" stroke={resolvedAccent} strokeWidth="1.5" />
          <path d="M64 38 L84 38 L92 48 L92 58 L64 58 Z" fill={mutedBar} stroke={resolvedAccent} strokeWidth="1.5" />
          <circle cx="32" cy="62" r="7" fill={cardSurface} stroke={resolvedAccent} strokeWidth="2" />
          <circle cx="78" cy="62" r="7" fill={cardSurface} stroke={resolvedAccent} strokeWidth="2" />
        </svg>
      );
    }
    if (iconType === 'Camera') {
      return (
        <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
          <rect x="20" y="26" width="70" height="46" rx="7" fill={mutedBar} stroke={resolvedAccent} strokeWidth="1.5" />
          <circle cx="55" cy="49" r="14" fill={cardSurface} stroke={resolvedAccent} strokeWidth="2" />
          <circle cx="55" cy="49" r="6" fill={resolvedAccent} />
        </svg>
      );
    }
    if (iconType === 'CreditCard') {
      return (
        <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
          <rect x="16" y="22" width="78" height="48" rx="6" fill={resolvedAccent} fillOpacity="0.18" stroke={resolvedAccent} strokeWidth="1.5" />
          <rect x="24" y="32" width="16" height="11" rx="2" fill={resolvedAccent} />
          <path d="M24 56 L44 50 L62 54 L84 40" stroke={resolvedAccent} strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
    }
    if (iconType === 'ShieldCheck') {
      return (
        <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
          <path d="M55 18 L82 28 V48 C82 64 55 75 55 75 C55 75 28 64 28 48 V28 Z" fill={resolvedAccent} fillOpacity="0.2" stroke={resolvedAccent} strokeWidth="1.8" />
          <path d="M44 47 L52 55 L68 39" stroke={resolvedAccent} strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (iconType === 'Bed' || iconType === 'Home' || iconType === 'Building') {
      return (
        <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
          <rect x="20" y="34" width="28" height="40" fill={mutedBar} stroke={resolvedAccent} strokeWidth="1.4" />
          <rect x="52" y="20" width="38" height="54" fill={resolvedAccent} fillOpacity="0.2" stroke={resolvedAccent} strokeWidth="1.5" />
          <rect x="60" y="30" width="9" height="9" fill={resolvedAccent} />
          <rect x="73" y="30" width="9" height="9" fill={resolvedAccent} />
        </svg>
      );
    }
    if (iconType === 'Dumbbell' || iconType === 'Crosshair') {
      return (
        <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
          <circle cx="55" cy="46" r="22" fill="none" stroke={resolvedAccent} strokeWidth="1.6" strokeDasharray="5 3" />
          <path d="M22 48 L38 48 L46 32 L56 60 L64 42 L72 48 L88 48" stroke={resolvedAccent} strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    }
    if (iconType === 'Coffee' || iconType === 'Utensils') {
      return (
        <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
          <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
          <path d="M32 34 H72 V54 C72 65 63 72 52 72 C41 72 32 65 32 54 Z" fill={resolvedAccent} fillOpacity="0.24" stroke={resolvedAccent} strokeWidth="1.8" />
          <path d="M72 40 H80 C84 40 84 54 80 54 H72" fill="none" stroke={resolvedAccent} strokeWidth="1.8" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 110 92" className="w-22 sm:w-24 h-20 shrink-0 relative z-10" aria-hidden="true">
        <rect x="6" y="8" width="98" height="76" rx="10" fill={cardSurface} stroke={resolvedAccent} strokeOpacity="0.55" strokeWidth="1.4" />
        <circle cx="16" cy="18" r="2.2" fill={resolvedAccent} />
        <circle cx="23" cy="18" r="2.2" fill={resolvedAccent} opacity="0.5" />
        <rect x="14" y="28" width="44" height="8" rx="3" fill={resolvedAccent} opacity="0.85" />
        <rect x="14" y="42" width="82" height="14" rx="4" fill={mutedBar} />
        <rect x="14" y="62" width="38" height="14" rx="4" fill={resolvedAccent} opacity="0.28" />
        <rect x="58" y="62" width="38" height="14" rx="4" fill={mutedBar} />
      </svg>
    );
  };

  return (
    <div
      className={`w-full h-full relative overflow-hidden flex items-center justify-between px-4 sm:px-5 py-3.5 select-none gap-3 ${className}`}
      style={{
        background: isLightVibe
          ? 'linear-gradient(135deg, #F4F3EF 0%, #E7E5DE 100%)'
          : `linear-gradient(135deg, #090E1B 0%, #11182C 60%, ${resolvedAccent}26 100%)`,
        color: isLightVibe ? '#16181D' : '#F1F5F9',
      }}
    >
      <div
        className="absolute -right-8 -top-8 w-36 h-36 rounded-full blur-2xl opacity-35 pointer-events-none"
        style={{ backgroundColor: resolvedAccent }}
      />
      <div className="relative z-10 space-y-1.5 flex-1 min-w-0">
        <div className="text-[9px] font-mono uppercase tracking-[0.2em] truncate" style={{ color: resolvedAccent }}>
          {demo.industryLabel || demo.categoryLabel || demo.tag || 'Portfolio Build'}
        </div>
        <div className="font-bold text-sm leading-tight line-clamp-2">{title}</div>
        <div className="flex items-center gap-1.5 pt-0.5 flex-wrap">
          <span
            className="px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border"
            style={{
              borderColor: `${resolvedAccent}66`,
              backgroundColor: `${resolvedAccent}1A`,
              color: isLightVibe ? '#16181D' : '#F8FAFC',
            }}
          >
            {demo.vibe || demo.status || 'Studio'}
          </span>
          {chips[0] && (
            <span className="text-[9px] font-mono opacity-65 truncate max-w-[110px]">{chips[0]}</span>
          )}
        </div>
      </div>

      {renderDomainSVG()}
    </div>
  );
}

export default DemoCardPoster;
