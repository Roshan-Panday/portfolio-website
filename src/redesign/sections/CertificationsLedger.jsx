import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowUpRight, Award, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { usePortfolioStore } from '../../store/usePortfolioStore';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL || '/';
const buildBaseUrl = (relPath = '') => {
  if (/^https?:\/\//i.test(relPath)) return relPath;
  const cleaned = relPath.replace(/^\.\//, '').replace(/^\/+/, '');
  return `${BASE.endsWith('/') ? BASE : `${BASE}/`}${cleaned}`;
};

const DEFAULT_CERTIFICATES = [
  {
    id: 'c1',
    title: 'MCA Degree',
    category: 'DEGREE',
    desc: 'Master of Computer Applications — AI & Database Architecture.',
    src: './assets/img/certificates/degree-mca.webp',
  },
  {
    id: 'c2',
    title: 'BCA Degree',
    category: 'DEGREE',
    desc: 'Bachelor of Computer Applications.',
    src: './assets/img/certificates/degree-bca.webp',
  },
  {
    id: 'c3',
    title: 'Cybersecurity Intro',
    category: 'CISCO',
    desc: 'Network defense & threat identification certification.',
    src: './assets/img/certificates/cisco-cybersecurity.webp',
  },
  {
    id: 'c4',
    title: 'Threat Management',
    category: 'CISCO',
    desc: 'Advanced threat detection certification.',
    src: './assets/img/certificates/cisco-threat-mgmt.webp',
  },
  {
    id: 'c5',
    title: 'Networking Basics',
    category: 'CISCO',
    desc: 'Core routing, IP protocol, network architecture.',
    src: './assets/img/certificates/cisco-networking.webp',
  },
  {
    id: 'c6',
    title: 'Hardware Engineering',
    category: 'CISCO',
    desc: 'System assembly, diagnostics, hardware maintenance.',
    src: './assets/img/certificates/cisco-hardware.webp',
  },
  {
    id: 'c7',
    title: 'IIT Madras Cert',
    category: 'PROFESSIONAL',
    desc: 'Technical standard validation from IIT Madras.',
    src: './assets/img/certificates/cert-iitm.webp',
  },
  {
    id: 'c8',
    title: 'Merit Award',
    category: 'AWARD',
    desc: 'Bharat Vikas recognition for science & technical education.',
    src: './assets/img/certificates/cert-bharat-vikas.webp',
  },
];

export function CertificationsLedger({ certificates: certsProp }) {
  const storeCerts = usePortfolioStore((s) => s.data?.certificates);
  const sectionRef = useRef(null);
  const counterRef = useRef(null);
  const [previewIndex, setPreviewIndex] = useState(null);

  const items = useMemo(() => {
    const raw =
      (Array.isArray(certsProp) && certsProp.length > 0 && certsProp) ||
      (Array.isArray(storeCerts) && storeCerts.length > 0 && storeCerts) ||
      DEFAULT_CERTIFICATES;

    return raw.map((cert, idx) => ({
      ...cert,
      indexLabel: String(idx + 1).padStart(2, '0'),
      resolvedSrc: buildBaseUrl(cert.src || ''),
    }));
  }, [certsProp, storeCerts]);

  const totalCount = items.length;
  const degreeCount = items.filter((c) => c.category === 'DEGREE').length;
  const ciscoCount = items.filter((c) => c.category === 'CISCO').length;
  const otherCount = totalCount - degreeCount - ciscoCount;

  // Animated count-up + staggered ledger row entrances via GSAP ScrollTrigger inside gsap.context()
  useEffect(() => {
    const el = sectionRef.current;
    const counterEl = counterRef.current;
    if (!el || !counterEl) return;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      counterEl.textContent = String(totalCount).padStart(2, '0');
      return undefined;
    }

    const ctx = gsap.context(() => {
      const counterObj = { val: 0 };
      gsap.to(counterObj, {
        val: totalCount,
        duration: 1.35,
        ease: 'power3.out',
        snap: { val: 1 },
        onUpdate: () => {
          if (counterEl) {
            counterEl.textContent = String(Math.round(counterObj.val)).padStart(2, '0');
          }
        },
        scrollTrigger: {
          trigger: el,
          start: 'top 88%',
          once: true,
        },
      });

      const rows = el.querySelectorAll('.ed-ledger-row, .ed-milestone-callout');
      if (rows.length > 0) {
        gsap.fromTo(
          rows,
          { opacity: 0, y: 20 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [totalCount]);

  // Modal keyboard navigation (Escape, Left, Right) + body scroll lock
  useEffect(() => {
    if (previewIndex === null) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setPreviewIndex(null);
      } else if (e.key === 'ArrowRight') {
        setPreviewIndex((prev) => (prev === null ? null : (prev + 1) % totalCount));
      } else if (e.key === 'ArrowLeft') {
        setPreviewIndex((prev) =>
          prev === null ? null : (prev - 1 + totalCount) % totalCount
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [previewIndex, totalCount]);

  const activeCert = previewIndex !== null ? items[previewIndex] : null;

  return (
    <section
      id="ed-credentials"
      ref={sectionRef}
      className="ed-ledger-band"
      aria-label="Degrees and certifications ledger"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Large Playfair Display Stat Counter */}
          <div className="lg:col-span-4 lg:sticky lg:top-28 space-y-6">
            <span className="ed-mono text-[11px] uppercase tracking-[0.24em] text-[var(--ed-ice)]/85 block">
              08 / Verified Ledger
            </span>

            <div className="flex items-baseline gap-4">
              <span
                ref={counterRef}
                className="ed-serif text-[clamp(4.5rem,9vw,7.5rem)] leading-none tracking-tight text-white font-normal tabular-nums drop-shadow-[0_4px_24px_var(--ed-spotlight)]"
                aria-label={`${totalCount} verified degrees and certifications`}
              >
                {String(totalCount).padStart(2, '0')}
              </span>
              <Award className="w-7 h-7 text-[var(--ed-accent)] mb-3" aria-hidden="true" />
            </div>

            <div className="space-y-2.5">
              <h2 className="ed-serif text-2xl sm:text-3xl text-white leading-snug">
                Degrees, Certifications &amp; <em className="italic font-bold ed-accent-text">Honours.</em>
              </h2>
              <p className="text-sm text-[#E3EFFB]/65 leading-relaxed max-w-sm">
                Every row links directly to the original scanned degree or verified certificate. Select any entry to inspect the full credential.
              </p>
            </div>

            {/* Breakdown Hairline Stats */}
            <div className="pt-5 border-t border-[#E3EFFB]/14 grid grid-cols-3 gap-4">
              <div>
                <div className="ed-serif text-2xl text-[#E3EFFB]">{degreeCount}</div>
                <div className="ed-mono text-[10px] uppercase tracking-[0.16em] text-[#E3EFFB]/50 mt-0.5">
                  Degrees
                </div>
              </div>
              <div>
                <div className="ed-serif text-2xl text-[#E3EFFB]">{ciscoCount}</div>
                <div className="ed-mono text-[10px] uppercase tracking-[0.16em] text-[#E3EFFB]/50 mt-0.5">
                  Cisco
                </div>
              </div>
              <div>
                <div className="ed-serif text-2xl text-[#E3EFFB]">{otherCount}</div>
                <div className="ed-mono text-[10px] uppercase tracking-[0.16em] text-[#E3EFFB]/50 mt-0.5">
                  Honours
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Community Milestone Callout + Hairline-Bordered Rows */}
          <div className="lg:col-span-8 space-y-5 min-w-0">
            {/* Highlight Callout: HoK India Esports Milestone */}
            <div className="ed-milestone-callout ed-glass-card rounded-2xl p-5 sm:p-6 border border-[#6EE7B7]/35 bg-[#0C1428]/85 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 ed-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-[#6EE7B7]/15 border border-[#6EE7B7]/35 text-[#A7F3D0]">
                    <Award className="w-3 h-3 text-[#6EE7B7]" />
                    2026 Esports Milestone
                  </span>
                  <span className="ed-mono text-[10px] uppercase tracking-[0.16em] text-[#B9D8F2]/80">
                    Honor of Kings (India) · Jan – Oct 2026
                  </span>
                </div>
                <h3 className="ed-serif text-lg sm:text-xl text-[#E3EFFB] leading-snug">
                  Top 10 Most-Watched Gaming &amp; Esports Tournament Community Milestone
                </h3>
                <p className="text-xs sm:text-[13px] text-[#E3EFFB]/70 leading-relaxed">
                  Official Community Moderator &amp; GFX Designer (joined pre-launch ahead of the March 2026 India launch), delivering tournament graphics, broadcast banners &amp; community operations.
                </p>
              </div>
            </div>

            <div className="border-t border-[#E3EFFB]/14">
            {items.map((cert, idx) => (
              <button
                key={cert.id || idx}
                type="button"
                onClick={() => setPreviewIndex(idx)}
                className="ed-ledger-row group"
                aria-label={`View certificate: ${cert.title}`}
              >
                <span className="ed-mono text-xs text-[#E3EFFB]/45 tabular-nums w-7 shrink-0">
                  {cert.indexLabel}
                </span>

                <div className="ed-ledger-thumb shrink-0" aria-hidden="true">
                  <img
                    src={cert.resolvedSrc}
                    alt=""
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0 text-left">
                  <div className="flex flex-wrap items-center gap-2.5 mb-1">
                    <span className="ed-mono text-[10px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full border border-[#B9D8F2]/25 text-[#B9D8F2]">
                      {cert.category}
                    </span>
                  </div>
                  <div className="ed-serif text-xl sm:text-2xl text-[#E3EFFB] group-hover:text-white transition-colors truncate">
                    {cert.title}
                  </div>
                  <p className="text-xs sm:text-sm text-[#E3EFFB]/60 mt-1 line-clamp-2">
                    {cert.desc}
                  </p>
                </div>

                <span className="ed-ledger-arrow shrink-0" aria-hidden="true">
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </button>
            ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lightweight Image Preview Modal */}
      {activeCert && (
        <div
          className="ed-cert-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`Preview of ${activeCert.title}`}
          onClick={() => setPreviewIndex(null)}
        >
          <div
            className="ed-cert-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#E3EFFB]/14">
              <div className="min-w-0">
                <div className="flex items-center gap-2.5">
                  <span className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[#B9D8F2]">
                    {activeCert.indexLabel} / {String(totalCount).padStart(2, '0')} · {activeCert.category}
                  </span>
                </div>
                <h3 className="ed-serif text-xl sm:text-2xl text-[#E3EFFB] truncate mt-0.5">
                  {activeCert.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewIndex(null)}
                className="ed-modal-close shrink-0"
                aria-label="Close certificate preview"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="ed-cert-modal-body">
              <img
                key={activeCert.id || activeCert.resolvedSrc}
                src={activeCert.resolvedSrc}
                alt={activeCert.title}
                className="max-h-[68vh] w-auto max-w-full rounded-lg object-contain shadow-2xl ed-img-settle"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 px-5 py-3.5 border-t border-[#E3EFFB]/14">
              <p className="text-xs sm:text-sm text-[#E3EFFB]/70 max-w-lg">
                {activeCert.desc}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setPreviewIndex((prev) => (prev - 1 + totalCount) % totalCount)
                  }
                  className="ed-modal-action cursor-pointer"
                  aria-label="Previous certificate"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                  <span>Prev</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewIndex((prev) => (prev + 1) % totalCount)}
                  className="ed-modal-action cursor-pointer"
                  aria-label="Next certificate"
                >
                  <span>Next</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default CertificationsLedger;
