import React, { useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Award,
  Bot,
  Code2,
  GraduationCap,
  Palette,
  Scale,
  Sparkles,
  Trophy,
} from 'lucide-react';
import mediaManifest from '../data/mediaManifest.json';
import { spotlightTiltProps } from '../utils/motionEffects';

gsap.registerPlugin(ScrollTrigger);

const BASE = import.meta.env.BASE_URL || '/';
const buildBaseUrl = (relPath = '') =>
  `${BASE.endsWith('/') ? BASE : `${BASE}/`}${relPath.replace(/^\/+/, '')}`;
const encodeAssetUrl = (relPath = '') =>
  buildBaseUrl(relPath.split('/').map((seg) => encodeURIComponent(seg)).join('/'));

const BADGE_ICON_MAP = {
  CODE: Code2,
  DEGREE: GraduationCap,
  AI: Bot,
  ESPORTS: Trophy,
  GFX: Palette,
  LAW: Scale,
};

const FILTER_OPTIONS = [
  { key: 'ALL', label: 'All Chapters' },
  { key: 'CODE', label: 'Engineering' },
  { key: 'AI', label: 'AI Systems' },
  { key: 'ESPORTS_GFX', label: 'Esports & GFX' },
  { key: 'DEGREE_LAW', label: 'Degrees & Law' },
];

function buildCuratedChapters() {
  const thumbs = mediaManifest.widescreen16x9 || [];
  const hokPath =
    thumbs.find((p) => p === 'assets/img/project-thumbnails/16 by 9/7.webp') ||
    'assets/img/project-thumbnails/16 by 9/7.webp';
  const gangstarPath =
    thumbs.find((p) => p === 'assets/img/project-thumbnails/16 by 9/gangster-mirage-city.webp') ||
    'assets/img/project-thumbnails/16 by 9/gangster-mirage-city.webp';
  const hokThumb = encodeAssetUrl(hokPath);
  const gangstarThumb = encodeAssetUrl(gangstarPath);

  return [
    {
      id: 'story-2021',
      yearLabel: '2021',
      period: '2021 · Foundation',
      title: 'C++ & Core Logic',
      subtitle: 'Algorithms, Memory & Custom 2D Game Physics',
      badges: ['CODE'],
      filterGroup: 'CODE',
      quote: 'Where the craft began — raw pointers, data structures, and zero-abstraction logic.',
      desc: 'Built a custom 2D Action RPG engine (MH_2D Engine) from scratch in Java and terminal cryptography systems (Secure Vault) in C++ with strict memory discipline.',
      tech: ['C++', 'Java OOP', 'Data Structures', '2D Physics Engine'],
    },
    {
      id: 'story-2022',
      yearLabel: '2022',
      period: '2021 – 2022 · Academic & Ops',
      title: 'BCA Foundations & Web Operations',
      subtitle: 'Maharaja Agrasen Himalayan Garhwal University · Digital Infrastructure',
      badges: ['DEGREE', 'CODE'],
      filterGroup: 'DEGREE_LAW',
      quote: 'Digitizing large-scale records into clean, query-optimized relational systems.',
      desc: 'Completed Bachelor of Computer Applications (BCA) while leading SQL database workflows, member portals, and operational web automation.',
      tech: ['BCA Degree', 'SQL Optimization', 'Web Operations', 'Analytics'],
    },
    {
      id: 'story-2023',
      yearLabel: '2023',
      period: '2023 · Production Engineering',
      title: 'Full-Stack & FinTech Web Apps',
      subtitle: 'MSB E-Trade Securities & Custom Client CMS Platforms',
      badges: ['CODE'],
      filterGroup: 'CODE',
      quote: 'Mission-critical connectivity where sub-2s execution and uptime define trust.',
      desc: 'Supported real-time trading backend systems at MSB E-Trade Securities and engineered high-conversion PHP/MySQL custom CMS platforms for hospitality & travel brands.',
      tech: ['PHP / MySQL', 'Trading Systems', 'Custom CMS', 'Razorpay / UPI'],
    },
    {
      id: 'story-2024',
      yearLabel: '2024',
      period: '2023 – 2024 · Postgraduate & R&D',
      title: 'MCA & AI Systems',
      subtitle: 'Master of Computer Applications · Local RTX 3070 Ti AI Pipeline',
      badges: ['DEGREE', 'AI'],
      filterGroup: 'AI',
      quote: 'Intelligence that lives locally — zero cloud leakage, sub-50ms voice and LLM inference.',
      desc: 'Earned Master of Computer Applications (MCA) specializing in AI & Database Architecture while pioneering Project ROSA using quantized LLMs, PyTorch, and Whisper.',
      tech: ['MCA Degree', 'PyTorch', 'Local LLM', 'Whisper Voice', 'Three.js'],
    },
    {
      id: 'story-hok-2026',
      yearLabel: 'Jan–Oct 2026',
      period: 'Jan 2026 – Oct 2026 · Esports Milestone',
      title: 'Honor of Kings (India)',
      subtitle: 'Pre-Launch Team → March Launch → Official Community Mod & GFX Designer',
      badges: ['ESPORTS', 'GFX'],
      filterGroup: 'ESPORTS_GFX',
      achievement: 'Top 10 Most-Watched Gaming & Esports Tournaments',
      quote: 'High-clarity visual identity built for fast-moving competitive gaming communities.',
      desc: 'Joined the pre-launch team ahead of the March 2026 India launch; moderated official community hubs and crafted tournament graphics, broadcast banners, and event visuals.',
      tech: ['Pre-Launch Ops', 'Tournament GFX', 'Broadcast Banners', 'Community Mod'],
      previewImg: hokThumb,
      featured: true,
    },
    {
      id: 'story-gangstar-2026',
      yearLabel: 'Jun 2026–Now',
      period: 'Jun 2026 – Present · Visual Direction',
      title: 'Gangstar: Mirage City GFX',
      subtitle: 'Official Community GFX Designer & Campaign Visuals',
      badges: ['GFX'],
      filterGroup: 'ESPORTS_GFX',
      quote: 'Sharp composition turns community moments into scroll-stopping visuals.',
      desc: 'Designing ongoing promotional thumbnails, event announcement visuals, and stylized graphic assets tailored for creators and live game campaigns.',
      tech: ['Promotional GFX', 'YouTube Thumbnails', 'Event Visuals', 'Art Direction'],
      previewImg: gangstarThumb,
    },
    {
      id: 'story-2026-plus',
      yearLabel: '2026+',
      period: '2026 & Beyond · Synthesis',
      title: 'LL.B. (Hons.) & Project ROSA',
      subtitle: 'Future Counsel · Solo System Architect · AI, Motion & Design',
      badges: ['LAW', 'AI'],
      filterGroup: 'DEGREE_LAW',
      quote: 'Uniting legal precision, autonomous AI workflows, and bespoke visual engineering.',
      desc: 'Pursuing LL.B. (Hons.) while expanding Project ROSA, interactive 3D WebGL experiences, motion graphics pipelines, and full-ownership digital ecosystems for global clients.',
      tech: ['LL.B. (Hons.)', 'Project ROSA', 'n8n / MCP Agents', 'GSAP & WebGL'],
    },
  ];
}

export function JourneyDial() {
  const sectionRef = useRef(null);
  const spineWrapRef = useRef(null);
  const spineFillRef = useRef(null);
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [activeChapterId, setActiveChapterId] = useState('story-hok-2026');

  const chapters = useMemo(() => buildCuratedChapters(), []);

  const visibleChapters = useMemo(() => {
    if (activeFilter === 'ALL') return chapters;
    return chapters.filter((c) => c.filterGroup === activeFilter || c.badges.includes(activeFilter));
  }, [chapters, activeFilter]);

  useEffect(() => {
    const section = sectionRef.current;
    const spineWrap = spineWrapRef.current;
    const spineFill = spineFillRef.current;
    if (!section) return undefined;

    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      if (spineFill) spineFill.style.transform = 'scaleY(1)';
      return undefined;
    }

    const ctx = gsap.context(() => {
      if (spineWrap && spineFill) {
        gsap.fromTo(
          spineFill,
          { scaleY: 0 },
          {
            scaleY: 1,
            ease: 'none',
            scrollTrigger: {
              trigger: spineWrap,
              start: 'top 76%',
              end: 'bottom 62%',
              scrub: 0.65,
            },
          }
        );
      }

      const cards = section.querySelectorAll('.ed-story-card');
      cards.forEach((card, idx) => {
        const isDesktopEven = idx % 2 === 0;
        gsap.fromTo(
          card,
          {
            opacity: 0,
            y: 28,
            x: window.innerWidth >= 768 ? (isDesktopEven ? -22 : 22) : 0,
            scale: 0.97,
          },
          {
            opacity: 1,
            y: 0,
            x: 0,
            scale: 1,
            duration: 0.65,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });

      const nodes = section.querySelectorAll('.ed-story-node');
      if (nodes.length > 0) {
        gsap.fromTo(
          nodes,
          { scale: 0.5, opacity: 0 },
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            stagger: 0.08,
            ease: 'back.out(1.7)',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: spineWrap || section,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, section);

    const refreshId = requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      cancelAnimationFrame(refreshId);
      ctx.revert();
    };
  }, [activeFilter]);

  return (
    <section
      id="ed-journey"
      ref={sectionRef}
      className="ed-story-band"
      aria-label="Career, education and creative story timeline"
    >
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-12 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 md:mb-14">
          <div className="max-w-2xl min-w-0">
            <span className="ed-mono text-[11px] uppercase tracking-[0.26em] text-[var(--ed-ice)]/85 inline-flex items-center gap-2 mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[var(--ed-accent)]" />
              04 / Story-Scroll Timeline
            </span>
            <h2 className="ed-serif text-[clamp(2.1rem,4.8vw,3.9rem)] leading-[1.06] tracking-tight text-white">
              Every chapter, plotted in{' '}
              <em className="italic font-bold ed-accent-text">motion.</em>
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-3">
            <p className="text-sm sm:text-[15px] text-[var(--ed-ice-soft)]/72 max-w-md lg:text-right leading-relaxed">
              From C++ foundations and BCA/MCA degrees to Honor of Kings Top-10 esports operations, Mirage City GFX, and LL.B. (Hons.).
            </p>

            {/* Clean Category Filter Pills — Zero cramped wrapping */}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter timeline chapters">
              {FILTER_OPTIONS.map((opt) => {
                const isActive = activeFilter === opt.key;
                return (
                  <button
                    key={opt.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(opt.key)}
                    className={`ed-vault-tab cursor-pointer ${isActive ? 'is-active' : ''}`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Scroll-Driven Vertical Spine Timeline */}
        <div ref={spineWrapRef} className="ed-story-timeline relative">
          {/* Glowing Vertical Track + GSAP Scrubbed Fill */}
          <div className="ed-timeline-spine" aria-hidden="true">
            <div ref={spineFillRef} className="ed-timeline-spine-fill" />
          </div>

          <div className="space-y-8 md:space-y-12">
            {visibleChapters.map((chapter, idx) => {
              const isLeft = idx % 2 === 0;
              const isFocused = activeChapterId === chapter.id;

              return (
                <div
                  key={chapter.id}
                  className={`ed-story-row ${isLeft ? 'is-left' : 'is-right'}`}
                >
                  {/* Glowing Spine Node Ring */}
                  <button
                    type="button"
                    onClick={() => setActiveChapterId(chapter.id)}
                    aria-label={`Focus chapter ${chapter.yearLabel}: ${chapter.title}`}
                    className={`ed-story-node ${isFocused || chapter.featured ? 'is-active' : ''}`}
                  >
                    <span className="ed-story-node-core" />
                  </button>

                  {/* Alternating Glass Chapter Card */}
                  <article
                    onMouseEnter={() => setActiveChapterId(chapter.id)}
                    onClick={() => setActiveChapterId(chapter.id)}
                    {...spotlightTiltProps(3.5)}
                    className={`ed-story-card ed-glass-card ed-spotlight-card rounded-3xl p-6 sm:p-7 relative overflow-hidden ${
                      isFocused ? 'is-focused' : ''
                    }`}
                  >
                    {/* Header Row: Year Pill + Category Badges */}
                    <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3.5">
                      <span className="ed-story-year-pill ed-mono">
                        {chapter.yearLabel}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        {chapter.badges.map((badge) => {
                          const BadgeIcon = BADGE_ICON_MAP[badge] || Sparkles;
                          return (
                            <span
                              key={badge}
                              className="ed-story-cat-badge ed-mono"
                            >
                              <BadgeIcon className="w-3 h-3" />
                              <span>{badge}</span>
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    <div className="ed-mono text-[10px] uppercase tracking-[0.16em] text-[var(--ed-ice)]/75 mb-1">
                      {chapter.period}
                    </div>

                    <h3 className="ed-serif text-2xl sm:text-[1.7rem] text-white leading-tight">
                      {chapter.title}
                    </h3>
                    <p className="ed-mono text-[11px] uppercase tracking-[0.12em] text-[var(--ed-accent)] mt-1.5">
                      {chapter.subtitle}
                    </p>

                    {chapter.achievement && (
                      <div className="mt-3.5 inline-flex items-center gap-2 rounded-xl border border-emerald-400/35 bg-emerald-400/10 px-3 py-1.5 text-[11.5px] font-semibold text-emerald-200">
                        <Award className="w-4 h-4 text-emerald-300 shrink-0" />
                        <span>{chapter.achievement}</span>
                      </div>
                    )}

                    {chapter.previewImg && (
                      <div className="mt-4 rounded-2xl overflow-hidden border border-white/20 bg-[#050914] aspect-[16/9] shadow-[0_12px_32px_rgba(3,6,15,0.55)]">
                        <img
                          src={chapter.previewImg}
                          alt={`${chapter.title} preview`}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover saturate-110 transition-transform duration-500 hover:scale-105"
                        />
                      </div>
                    )}

                    {chapter.quote && (
                      <blockquote className="mt-4 pl-3.5 border-l-2 border-[var(--ed-accent)]/55 ed-serif italic text-sm sm:text-[15px] text-[var(--ed-ice-soft)]/80 leading-relaxed">
                        &ldquo;{chapter.quote}&rdquo;
                      </blockquote>
                    )}

                    <p className="mt-3.5 text-xs sm:text-sm text-[var(--ed-ice-soft)]/74 leading-relaxed">
                      {chapter.desc}
                    </p>

                    {chapter.tech?.length > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-white/10 flex flex-wrap gap-1.5">
                        {chapter.tech.map((t) => (
                          <span
                            key={t}
                            className="ed-mono text-[10px] px-2.5 py-1 rounded-full bg-white/[0.06] border border-white/14 text-[var(--ed-ice-soft)]/88"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export const StoryTimeline = JourneyDial;
export default JourneyDial;
