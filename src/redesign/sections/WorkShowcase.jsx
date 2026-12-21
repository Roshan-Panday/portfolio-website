import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowUpRight,
  Award,
  Calendar,
  CheckCircle2,
  Code2,
  ExternalLink,
  Layers,
  LayoutGrid,
  Play,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import { projectsData } from '../../data';
import { showcaseDemos } from '../../data/showcaseData';
import mediaManifest from '../data/mediaManifest.json';
import { spotlightTiltProps } from '../utils/motionEffects';
import { EditorialLightbox } from '../components/EditorialLightbox';
import { GitHubOpenSourceGrid } from '../components/GitHubOpenSourceGrid';
import { ShowcaseCoverVisual } from '../../components/showcase/DemoCardPoster';

gsap.registerPlugin(ScrollTrigger);

/**
 * Ensures relative asset and demo paths resolve cleanly under GitHub Pages subpaths.
 */
function withBase(path) {
  if (!path) return '';
  if (/^(https?:|data:|blob:|#)/.test(path)) return path;
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  const clean = path.replace(/^\.?\//, '');
  return `${normalizedBase}${clean}`;
}

function encodeManifestUrl(relPath = '') {
  return withBase(
    relPath
      .split('/')
      .map((seg) => encodeURIComponent(seg))
      .join('/')
  );
}

function labelFromPath(relPath = '') {
  const filename = relPath.split('/').pop() || relPath;
  return filename
    .replace(/\.[^.]+$/, '')
    .replace(/[-_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function getVaultAspectClass(item) {
  const folder = String(item?.folder || '').toLowerCase();
  const ratioGroup = item?.ratioGroup || '';
  const w = Number(item?.width) || 0;
  const h = Number(item?.height) || 0;
  const r = w > 0 && h > 0 ? w / h : 0;

  if (folder === '55 by 9' || r >= 5.0) return 'aspect-[21/6]';
  if (folder === '4 by 1' || ratioGroup === 'Ultra-Wide') return 'aspect-[4/1]';
  if (ratioGroup === 'Square') return 'aspect-square';
  if (ratioGroup === 'Portrait') return 'aspect-[9/16]';
  return 'aspect-[16/9]';
}

const INITIAL_VAULT_LIMIT = 18;

function getDemoById(id) {
  return showcaseDemos.find((d) => d.id === id) || null;
}

function findDemoForProject(project) {
  if (!project) return null;
  if (project.isDemo && project.demoUrl) return project.demoUrl;
  const key = `${project.slug || ''} ${project.title || ''}`.toLowerCase();
  if (key.includes('blue heaven') || key.includes('bhandari')) {
    return getDemoById('rafting-adventure')?.iframeUrl || getDemoById('luxury-travel')?.iframeUrl || 'demos/1-luxury-travel.html';
  }
  if (key.includes('rosa') || key.includes('ai')) {
    return getDemoById('futuristic-ai')?.iframeUrl || 'demos/9-futuristic-ai.html';
  }
  if (key.includes('invoice') || key.includes('bill') || key.includes('payflow')) {
    return getDemoById('saas-billing')?.iframeUrl || 'demos/4-saas-billing.html';
  }
  if (key.includes('property') || key.includes('real estate')) {
    return getDemoById('real-estate-demo')?.iframeUrl || 'demos/6-real-estate.html';
  }
  if (key.includes('shopeasy') || key.includes('commerce')) {
    return getDemoById('ecommerce-store')?.iframeUrl || null;
  }
  if (key.includes('eventpulse') || key.includes('event')) {
    return getDemoById('event-venue')?.iframeUrl || null;
  }
  return null;
}

function classifyProjectCategory(project) {
  if (project?.isDemo) return 'Demos';
  const status = String(project?.status || '').toUpperCase();
  const text = `${project?.tag || ''} ${(project?.tech || []).join(' ')} ${project?.title || ''}`.toLowerCase();

  if (status.includes('PRODUCTION')) return 'Production';
  if (status.includes('ENTERPRISE')) return 'Enterprise';
  if (
    status.includes('PROTOTYPE') ||
    status.includes('TOOLKIT') ||
    text.includes('ai') ||
    text.includes('llm') ||
    text.includes('pytorch') ||
    text.includes('c++') ||
    text.includes('java') ||
    text.includes('engine') ||
    text.includes('three.js') ||
    text.includes('crypto') ||
    text.includes('analytics') ||
    text.includes('algorithm')
  ) {
    return 'AI & Systems';
  }
  return 'Production';
}

const FILTER_PILLS = ['All', 'Production', 'Enterprise', 'AI & Systems', 'Demos'];

const COMMUNITY_ROLES = [
  {
    index: '01 · OFFICIAL ROLE',
    period: 'Jan 2026 – Oct 2026',
    title: 'Honor of Kings (India)',
    role: 'Official Community Moderator & GFX Designer',
    achievement: 'Top 10 Most-Watched Gaming & Esports Tournaments',
    summary:
      'Joined pre-launch ahead of the March 2026 India launch; designed tournament graphics, stream/announcement banners, and community visuals; part of an esports/tournament run recognized among Top 10 Most-Watched Gaming & Esports Tournaments.',
    tags: ['Pre-Launch Team', 'Tournament GFX', 'Stream Banners', 'Community Moderation'],
  },
  {
    index: '02 · CREATIVE ROLE',
    period: 'Jun 2026 – Present',
    title: 'Gangstar: Mirage City',
    role: 'Community GFX Designer',
    achievement: 'Ongoing Official Community Visuals',
    summary:
      'Crafting ongoing promotional thumbnails, event visuals, and stylized community graphics tailored for campaigns and creator announcements.',
    tags: ['Promotional Thumbnails', 'Event Visuals', 'Community Graphics', 'Art Direction'],
  },
];

export function WorkShowcase({ projects }) {
  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const mobileTrackRef = useRef(null);

  const [activeFilter, setActiveFilter] = useState('All');
  const [showMobileGrid, setShowMobileGrid] = useState(false);
  const [mobileActiveDot, setMobileActiveDot] = useState(0);
  const [activeProjectModal, setActiveProjectModal] = useState(null);
  const [modalDemo, setModalDemo] = useState(null);
  const [vaultTab, setVaultTab] = useState('all');
  const [showAllVault, setShowAllVault] = useState(false);
  const [lightboxState, setLightboxState] = useState(null);

  const allProjects = useMemo(() => {
    const source = Array.isArray(projects) && projects.length > 0 ? projects : projectsData;

    const normalizedProjects = source.map((p) => {
      const titleLower = String(p.title || '').toLowerCase();
      const slugLower = String(p.slug || '').toLowerCase();
      const isJurisLegal =
        slugLower === 'juris-global-legal' || titleLower.includes('juris global');
      const rawThumb = p.thumbnailUrl || p.img || '';
      const isMattRidleyBook = rawThumb.includes('1589829085413');
      const isGamingProject =
        /esport|gaming|hok|honor|gangstar|tigml|bgmi|pubg|chess|rpg|2d-engine/i.test(
          `${slugLower} ${titleLower} ${p.tag || ''}`
        );
      const isEsportsManifestThumb = rawThumb.includes('project-thumbnails');
      const shouldUsePoster =
        isJurisLegal ||
        isMattRidleyBook ||
        !rawThumb ||
        (isEsportsManifestThumb && !isGamingProject);

      return {
        ...p,
        _category: classifyProjectCategory(p),
        _thumb: shouldUsePoster ? '' : rawThumb,
        _usePoster: shouldUsePoster,
        _demoUrl: findDemoForProject(p),
        isDemo: false,
      };
    });

    // Include interactive showcase demos cleanly so "Demos" filter uses dedicated covers/posters (never random gaming thumbs)
    const demoCards = showcaseDemos.slice(0, 6).map((demo) => ({
      id: `demo-${demo.id}`,
      slug: demo.id,
      title: demo.title,
      status: 'LIVE DEMO',
      tag: demo.industryLabel || demo.category || 'Interactive Demo',
      tech: demo.featureChips || demo.tags || ['React', 'Interactive'],
      desc: demo.description || demo.subtitle || 'Interactive live template demo available right inside this portfolio.',
      challenge: 'Delivering an instant, high-conversion interactive preview without page reloads or external hosting delays.',
      solution: 'Engineered as a self-contained responsive demo with live animations and clean visual hierarchy.',
      result: 'Launches fullscreen in-page with smooth mobile and desktop interaction.',
      features: demo.features || ['Responsive Live Preview', 'Instant Launch Modal', 'Custom UI Architecture'],
      link: null,
      github: null,
      demoUrl: demo.iframeUrl,
      _thumb: '',
      _usePoster: true,
      _demoObj: demo,
      _demoUrl: demo.iframeUrl,
      _category: 'Demos',
      isDemo: true,
    }));

    return [...normalizedProjects, ...demoCards];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeFilter === 'All') return allProjects;
    return allProjects.filter((p) => p._category === activeFilter);
  }, [allProjects, activeFilter]);

  // Brand & Project Logos from mediaManifest.json
  const brandLogos = useMemo(() => {
    return (mediaManifest.logos || []).map((relPath) => ({
      key: relPath,
      src: encodeManifestUrl(relPath),
      title: labelFromPath(relPath),
      category: 'Brand Logo',
    }));
  }, []);

  // Build Creative & GFX Thumbnail Vault from mediaManifest.allThumbnails (auto-hiding empty tabs)
  const allVaultItems = useMemo(() => {
    const list = Array.isArray(mediaManifest.allThumbnails) ? mediaManifest.allThumbnails : [];
    return list.map((item) => {
      const folder = item.folder || '';
      const category = item.ratioGroup || 'Landscape';
      const isUltraWide =
        folder.toLowerCase() === '4 by 1' ||
        folder.toLowerCase() === '55 by 9' ||
        category === 'Ultra-Wide';

      return {
        key: item.path,
        category,
        folder,
        aspectRatio: folder ? folder.replace(/\s+by\s+/i, ':') : category,
        isUltraWide,
        ratio: getVaultAspectClass(item),
        src: encodeManifestUrl(item.path),
        title: item.title || labelFromPath(item.path),
      };
    });
  }, []);

  const vaultCategories = useMemo(() => {
    const groups = [
      { key: 'Landscape', label: 'Landscape' },
      { key: 'Square', label: 'Square' },
      { key: 'Ultra-Wide', label: 'Ultra-Wide' },
      { key: 'Portrait', label: 'Portrait' },
      { key: 'Custom', label: 'Custom' },
    ];
    return groups
      .map((g) => ({
        ...g,
        items: allVaultItems.filter((item) => item.category === g.key),
      }))
      .filter((c) => c.items.length > 0);
  }, [allVaultItems]);

  const visibleVaultItems = useMemo(() => {
    if (vaultTab === 'all') return allVaultItems;
    return allVaultItems.filter((item) => item.category === vaultTab);
  }, [allVaultItems, vaultTab]);

  const displayedVaultItems = useMemo(() => {
    if (showAllVault || visibleVaultItems.length <= INITIAL_VAULT_LIMIT) {
      return visibleVaultItems;
    }
    return visibleVaultItems.slice(0, INITIAL_VAULT_LIMIT);
  }, [visibleVaultItems, showAllVault]);

  // GSAP ScrollTrigger staggered entrance (once: true so cards never get stuck invisible)
  useEffect(() => {
    const ctx = gsap.context(() => {
      const cards = gridRef.current?.querySelectorAll('.ed-proj-card');
      if (cards && cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: gridRef.current,
              start: 'top 88%',
              once: true,
            },
          }
        );
      }

      const roleCards = sectionRef.current?.querySelectorAll('.ed-role-card');
      if (roleCards && roleCards.length > 0) {
        gsap.fromTo(
          roleCards,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.65,
            stagger: 0.12,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: sectionRef.current.querySelector('.ed-collab-band'),
              start: 'top 88%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [activeFilter, showMobileGrid]);

  // Escape & body scroll lock for project/demo modals (EditorialLightbox manages its own lock & Escape)
  useEffect(() => {
    const anyOpen = Boolean(activeProjectModal || modalDemo);
    if (!anyOpen) return undefined;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (window.lenis && typeof window.lenis.stop === 'function') {
      window.lenis.stop();
    }

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (modalDemo) setModalDemo(null);
        else if (activeProjectModal) setActiveProjectModal(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevOverflow;
      if (window.lenis && typeof window.lenis.start === 'function') {
        window.lenis.start();
      }
    };
  }, [activeProjectModal, modalDemo]);

  // Track active mobile snap dot on swipe
  const handleMobileTrackScroll = () => {
    const track = mobileTrackRef.current;
    if (!track || !track.firstElementChild) return;
    const cardWidth = track.firstElementChild.getBoundingClientRect().width + 14;
    if (cardWidth <= 0) return;
    const idx = Math.round(track.scrollLeft / cardWidth);
    setMobileActiveDot(Math.min(filteredProjects.length - 1, Math.max(0, idx)));
  };

  const scrollMobileTo = (idx) => {
    const track = mobileTrackRef.current;
    if (!track || !track.children[idx]) return;
    track.children[idx].scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' });
  };

  const openProjectDemo = (project) => {
    const demoUrl = project._demoUrl || findDemoForProject(project);
    if (demoUrl) {
      setActiveProjectModal(null);
      setModalDemo({
        index: project.status || 'LIVE DEMO',
        title: project.title,
        subtitle: project.tag || 'Interactive Preview',
        demoUrl: withBase(demoUrl),
        externalUrl: project.link && /^https?:/.test(project.link) ? project.link : project.github || null,
      });
    } else if (project.link && /^https?:/.test(project.link)) {
      window.open(project.link, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <section id="editorial-work" ref={sectionRef} className="ed-work-root">
      {/* =================================================================
          PART A — COMPACT CLICKABLE PROJECT GRID (Midnight Navy #0B101E)
          ================================================================= */}
      <div className="ed-carousel-band">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8 md:mb-10">
            <div>
              <p className="ed-mono text-[11px] uppercase tracking-[0.26em] text-[var(--ed-ice)]/85 mb-3">
                06 / Selected Work · {filteredProjects.length} Builds
              </p>
              <h2 className="ed-serif text-4xl sm:text-5xl md:text-[3.4rem] leading-[1.04] tracking-[-0.02em] text-white">
                Crafted systems,{' '}
                <span className="italic font-bold ed-accent-text inline-block pr-2 pb-0.5">built to ship.</span>
              </h2>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Filter projects">
              {FILTER_PILLS.map((pill) => {
                const count = pill === 'All' ? allProjects.length : allProjects.filter((p) => p._category === pill).length;
                const active = activeFilter === pill;
                return (
                  <button
                    key={pill}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => {
                      setActiveFilter(pill);
                      setMobileActiveDot(0);
                      if (mobileTrackRef.current) mobileTrackRef.current.scrollLeft = 0;
                    }}
                    className={`ed-vault-tab cursor-pointer ${active ? 'is-active' : ''}`}
                  >
                    {pill}
                    <span className="ml-1.5 opacity-60">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mobile Toggle Bar */}
          <div className="flex md:hidden items-center justify-between mb-4">
            <span className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[#B9D8F2]/75">
              {showMobileGrid ? 'Grid View' : 'Swipe Cards'}
            </span>
            <button
              type="button"
              onClick={() => setShowMobileGrid((prev) => !prev)}
              className="ed-vault-tab cursor-pointer"
            >
              <LayoutGrid className="w-3.5 h-3.5 mr-1.5" />
              {showMobileGrid ? 'Swipe Track' : 'Show All Grid'}
            </button>
          </div>

          {/* Desktop 3-Column Grid + Mobile Grid Toggle */}
          <div
            ref={gridRef}
            className={`${showMobileGrid ? 'grid grid-cols-1 sm:grid-cols-2' : 'hidden md:grid md:grid-cols-2 lg:grid-cols-3'} gap-5 lg:gap-6`}
          >
            {filteredProjects.map((project, idx) => (
              <ProjectCard
                key={project.id || project.slug || idx}
                project={project}
                onClick={() => setActiveProjectModal(project)}
              />
            ))}
          </div>

          {/* Mobile One-Thumb Swipeable Snap Track */}
          {!showMobileGrid && (
            <div className="md:hidden">
              <div
                ref={mobileTrackRef}
                onScroll={handleMobileTrackScroll}
                className="ed-mobile-snap-track no-lenis"
              >
                {filteredProjects.map((project, idx) => (
                  <div key={project.id || project.slug || idx} className="ed-mobile-snap-slide">
                    <ProjectCard
                      project={project}
                      onClick={() => setActiveProjectModal(project)}
                    />
                  </div>
                ))}
              </div>

              {/* Dot indicator */}
              {filteredProjects.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 mt-5 flex-wrap">
                  {filteredProjects.slice(0, 12).map((p, idx) => (
                    <button
                      key={p.id || idx}
                      type="button"
                      onClick={() => scrollMobileTo(idx)}
                      aria-label={`Jump to ${p.title}`}
                      className={`ed-carousel-dot ${idx === mobileActiveDot ? 'is-active' : ''}`}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Explore All Original Builds Strip */}
          <div className="mt-14 md:mt-16 grid grid-cols-1 md:grid-cols-3 gap-5">
            <Link to="/playground" {...spotlightTiltProps(3.5)} className="ed-explore-card-dark ed-spotlight-card group">
              <div className="flex items-center justify-between mb-4">
                <span className="ed-explore-icon-dark">
                  <Sparkles size={18} />
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-[#B9D8F2]/60 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                />
              </div>
              <p className="ed-mono text-[10px] uppercase tracking-[0.22em] text-[#B9D8F2]/80 mb-1.5">
                32 Live Widgets
              </p>
              <h3 className="ed-serif text-2xl text-[#E3EFFB] mb-1.5">Interactive Playground</h3>
              <p className="text-sm text-[#E3EFFB]/70 leading-relaxed">
                Micro-interactions, shaders, calculators, and experimental UI builds.
              </p>
            </Link>

            <Link to="/work" {...spotlightTiltProps(3.5)} className="ed-explore-card-dark ed-spotlight-card group">
              <div className="flex items-center justify-between mb-4">
                <span className="ed-explore-icon-dark">
                  <LayoutGrid size={18} />
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-[#B9D8F2]/60 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                />
              </div>
              <p className="ed-mono text-[10px] uppercase tracking-[0.22em] text-[#B9D8F2]/80 mb-1.5">
                {showcaseDemos.length} Templates
              </p>
              <h3 className="ed-serif text-2xl text-[#E3EFFB] mb-1.5">Full Work &amp; Showcase</h3>
              <p className="text-sm text-[#E3EFFB]/70 leading-relaxed">
                Browse all production sites, standalone HTML demos, and React templates.
              </p>
            </Link>

            <Link to="/studio" {...spotlightTiltProps(3.5)} className="ed-explore-card-dark ed-spotlight-card group">
              <div className="flex items-center justify-between mb-4">
                <span className="ed-explore-icon-dark">
                  <Wrench size={18} />
                </span>
                <ArrowUpRight
                  size={18}
                  className="text-[#B9D8F2]/60 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all"
                />
              </div>
              <p className="ed-mono text-[10px] uppercase tracking-[0.22em] text-[#B9D8F2]/80 mb-1.5">
                Estimator &amp; Tools
              </p>
              <h3 className="ed-serif text-2xl text-[#E3EFFB] mb-1.5">Studio &amp; Pricing</h3>
              <p className="text-sm text-[#E3EFFB]/70 leading-relaxed">
                Scope your architecture, compare packages, and configure project add-ons.
              </p>
            </Link>
          </div>

          {/* Responsive GitHub & Open-Source Grid */}
          <GitHubOpenSourceGrid onSelectProject={(proj) => setActiveProjectModal(proj)} />
        </div>
      </div>

      {/* =================================================================
          PART B — COLLABORATIONS, ESPORTS & COMMUNITY ROLES + LOGOS + VAULT
          ================================================================= */}
      <div className="ed-collab-band">
        <div className="max-w-[1360px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="mb-10 md:mb-12">
            <p className="ed-mono text-[11px] uppercase tracking-[0.26em] text-[#B9D8F2]/80 mb-3">
              Gaming, Esports &amp; Visual Design
            </p>
            <h2 className="ed-serif text-3xl sm:text-5xl leading-[1.06] tracking-[-0.02em] text-white">
              Collaborations, Esports &amp;{' '}
              <em className="italic font-bold ed-accent-text">Community Roles.</em>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {COMMUNITY_ROLES.map((item) => (
              <article
                key={item.title}
                {...spotlightTiltProps(3.5)}
                className="ed-role-card ed-glass-card ed-spotlight-card rounded-3xl p-7 sm:p-9 relative overflow-hidden"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                  <span className="ed-mono text-[10px] uppercase tracking-[0.22em] text-[#B9D8F2]/85">
                    {item.index}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B9D8F2]/25 bg-[#B9D8F2]/10 px-3 py-1 ed-mono text-[10px] text-[#E3EFFB]">
                    <Calendar className="w-3 h-3 text-[#B9D8F2]" />
                    {item.period}
                  </span>
                </div>

                <h3 className="ed-serif text-2xl sm:text-3xl text-[#E3EFFB] leading-tight">
                  {item.title}
                </h3>
                <p className="ed-mono text-[11px] uppercase tracking-[0.14em] text-[#B9D8F2] mt-2">
                  {item.role}
                </p>

                {item.achievement && (
                  <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#6EE7B7]/30 bg-[#6EE7B7]/10 px-3.5 py-2 text-[11.5px] font-medium text-[#A7F3D0]">
                    <Award className="w-4 h-4 shrink-0 text-[#6EE7B7]" />
                    <span>{item.achievement}</span>
                  </div>
                )}

                <p className="mt-4 text-sm sm:text-[15px] text-[#E3EFFB]/78 leading-relaxed">
                  {item.summary}
                </p>

                <div className="mt-6 flex flex-wrap gap-2">
                  {item.tags.map((tag) => (
                    <span
                      key={tag}
                      className="ed-mono text-[10px] uppercase tracking-[0.12em] px-3 py-1 rounded-full bg-[#B9D8F2]/10 text-[#E3EFFB] border border-[#B9D8F2]/22"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </article>
            ))}
          </div>

          {/* Brand & Project Logos */}
          {brandLogos.length > 0 && (
            <div className="mt-16 md:mt-20">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
                <div>
                  <p className="ed-mono text-[11px] uppercase tracking-[0.26em] text-[#B9D8F2]/80 mb-2">
                    Identity Systems · {brandLogos.length} Marks
                  </p>
                  <h3 className="ed-serif text-2xl sm:text-3xl text-white leading-tight">
                    Brand &amp; Project{' '}
                    <em className="italic font-bold ed-accent-text">Logos.</em>
                  </h3>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3.5">
                {brandLogos.map((logo, idx) => (
                  <button
                    key={logo.key}
                    type="button"
                    onClick={() => setLightboxState({ items: brandLogos, index: idx })}
                    className="ed-logo-tile group cursor-pointer"
                    aria-label={`Inspect ${logo.title} logo`}
                  >
                    <div className="aspect-square w-full flex items-center justify-center p-3">
                      <img
                        src={logo.src}
                        alt={logo.title}
                        loading="lazy"
                        decoding="async"
                        className="max-w-full max-h-full object-contain transition-transform duration-300 group-hover:scale-110"
                      />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Creative & GFX Thumbnail Vault */}
          <div className="mt-16 md:mt-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
              <div>
                <p className="ed-mono text-[11px] uppercase tracking-[0.26em] text-[#B9D8F2]/80 mb-2">
                  Archive · {visibleVaultItems.length} Assets
                </p>
                <h3 className="ed-serif text-2xl sm:text-4xl text-white leading-tight">
                  Creative &amp; GFX{' '}
                  <em className="italic font-bold ed-accent-text">Thumbnail Vault.</em>
                </h3>
              </div>

              {/* Category Filter Tabs (empty tabs auto-hidden) */}
              <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter thumbnail vault">
                <button
                  type="button"
                  role="tab"
                  aria-selected={vaultTab === 'all'}
                  onClick={() => {
                    setVaultTab('all');
                    setShowAllVault(false);
                  }}
                  className={`ed-vault-tab cursor-pointer ${vaultTab === 'all' ? 'is-active' : ''}`}
                >
                  All ({allVaultItems.length})
                </button>
                {vaultCategories.map((cat) => (
                  <button
                    key={cat.key}
                    type="button"
                    role="tab"
                    aria-selected={vaultTab === cat.key}
                    onClick={() => {
                      setVaultTab(cat.key);
                      setShowAllVault(false);
                    }}
                    className={`ed-vault-tab cursor-pointer ${vaultTab === cat.key ? 'is-active' : ''}`}
                  >
                    {cat.label}
                    <span className="ml-1.5 opacity-60">{cat.items.length}</span>
                  </button>
                ))}
              </div>
            </div>

            <motion.div
              layout
              className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-4"
            >
              <AnimatePresence mode="popLayout">
                {displayedVaultItems.map((item, idx) => (
                  <motion.button
                    layout
                    key={item.key}
                    type="button"
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.25 }}
                    onClick={() => setLightboxState({ items: visibleVaultItems, index: idx })}
                    className="ed-vault-tile group cursor-pointer"
                    aria-label={`View ${item.title}`}
                  >
                    <div className={`w-full overflow-hidden rounded-xl bg-[#050914] border border-white/10 ${item.ratio}`}>
                      <img
                        key={`${vaultTab}-${item.key}`}
                        src={item.src}
                        alt={item.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover saturate-110 transition-transform duration-500 group-hover:scale-105 ed-img-settle"
                      />
                    </div>
                  </motion.button>
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Pagination / Show All + Studio Link */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              {visibleVaultItems.length > INITIAL_VAULT_LIMIT && (
                <button
                  type="button"
                  onClick={() => setShowAllVault((prev) => !prev)}
                  className="ed-btn-primary cursor-pointer"
                >
                  {showAllVault
                    ? `Show First ${INITIAL_VAULT_LIMIT}`
                    : `Show All ${visibleVaultItems.length} Thumbnails`}
                </button>
              )}
              <Link to="/studio" className="ed-btn-secondary no-underline">
                <span>Open Full Studio Gallery</span>
                <ArrowUpRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================================
          EXCITING ANIMATED PROJECT DETAILS POPUP MODAL
          Centered on desktop, smooth bottom-sheet on mobile
          ================================================================= */}
      <AnimatePresence>
        {activeProjectModal && (
          <motion.div
            key="proj-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setActiveProjectModal(null)}
            className="fixed inset-0 z-[135] flex items-end sm:items-center justify-center bg-[#040710]/82 backdrop-blur-xl sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label={`${activeProjectModal.title} details`}
          >
            <motion.div
              key="proj-modal-card"
              initial={{ opacity: 0, y: 56, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 36, scale: 0.96 }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              onClick={(e) => e.stopPropagation()}
              className="ed-proj-modal-card no-lenis"
            >
              {/* Mobile Drag Handle Indicator */}
              <div className="sm:hidden flex justify-center pt-2.5 pb-1 bg-[#0B101E]">
                <span className="h-1 w-10 rounded-full bg-[#B9D8F2]/30" />
              </div>

              {/* Sticky Close Button */}
              <button
                type="button"
                onClick={() => setActiveProjectModal(null)}
                aria-label="Close project details"
                className="absolute top-3.5 right-3.5 z-30 inline-flex items-center gap-1.5 rounded-full border border-[#E3EFFB]/22 bg-[#0B101E]/85 px-3 py-2 text-xs font-medium text-[#E3EFFB] hover:bg-[#E3EFFB] hover:text-[#0B101E] transition-colors backdrop-blur-md cursor-pointer"
              >
                <X className="w-4 h-4" />
                <span className="hidden sm:inline">Close</span>
              </button>

              {/* Preview Header */}
              <div className="relative shrink-0 w-full h-[180px] sm:h-[250px] overflow-hidden bg-[#070B15]">
                {activeProjectModal._thumb && (
                  <img
                    key={activeProjectModal._thumb}
                    src={activeProjectModal._thumb}
                    alt={activeProjectModal.title}
                    className="w-full h-full object-cover ed-img-settle"
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D1426] via-[#0D1426]/45 to-transparent" />

                <div className="absolute top-4 left-4 flex flex-wrap gap-2 pr-20">
                  <span className="ed-mono text-[10px] font-bold uppercase tracking-[0.16em] px-2.5 py-1 rounded-full bg-[#B9D8F2] text-[#0B101E]">
                    {activeProjectModal.status || 'PRODUCTION'}
                  </span>
                  {activeProjectModal.tag && (
                    <span className="ed-mono text-[10px] uppercase tracking-[0.14em] px-2.5 py-1 rounded-full bg-[#0B101E]/75 border border-[#E3EFFB]/20 text-[#E3EFFB] backdrop-blur-md">
                      {activeProjectModal.tag}
                    </span>
                  )}
                </div>

                <div className="absolute bottom-4 left-5 right-5">
                  <h3 className="ed-serif text-2xl sm:text-4xl font-bold text-white leading-tight drop-shadow-md">
                    {activeProjectModal.title}
                  </h3>
                </div>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5 overscroll-contain">
                <p className="text-sm sm:text-[15.5px] text-[#E3EFFB]/86 leading-relaxed">
                  {activeProjectModal.desc}
                </p>

                {/* Challenge / Solution */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="rounded-2xl border border-[#B9D8F2]/16 bg-[#131B31]/65 p-4">
                    <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[#F9A8D4] mb-1.5">
                      Challenge
                    </div>
                    <p className="text-xs sm:text-sm text-[#E3EFFB]/80 leading-relaxed">
                      {activeProjectModal.challenge || 'High performance requirements with custom architecture constraints.'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[#B9D8F2]/20 bg-[#131B31]/65 p-4">
                    <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[#B9D8F2] mb-1.5">
                      Architecture Solution
                    </div>
                    <p className="text-xs sm:text-sm text-[#E3EFFB]/80 leading-relaxed">
                      {activeProjectModal.solution || 'Engineered custom stack with zero bloat and optimized response pipelines.'}
                    </p>
                  </div>
                </div>

                {/* Result / Outcome */}
                {activeProjectModal.result && (
                  <div className="rounded-2xl border border-[#6EE7B7]/25 bg-[#6EE7B7]/[0.07] px-4 py-3 text-xs sm:text-sm text-[#D1FAE5] leading-relaxed">
                    <span className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[#6EE7B7] font-semibold mr-2">
                      Outcome:
                    </span>
                    {activeProjectModal.result}
                  </div>
                )}

                {/* Architecture Highlights */}
                {activeProjectModal.features?.length > 0 && (
                  <div>
                    <div className="ed-mono text-[10px] uppercase tracking-[0.2em] text-[#B9D8F2]/75 mb-2.5">
                      Architecture Highlights
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {activeProjectModal.features.map((feat) => (
                        <div
                          key={feat}
                          className="flex items-center gap-2.5 rounded-xl border border-[#E3EFFB]/10 bg-[#131B31]/55 px-3 py-2.5"
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0 text-[#6EE7B7]" />
                          <span className="ed-mono text-[11px] text-[#E3EFFB]/90">{feat}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tech Stack */}
                {activeProjectModal.tech?.length > 0 && (
                  <div>
                    <div className="ed-mono text-[10px] uppercase tracking-[0.2em] text-[#B9D8F2]/75 mb-2">
                      Tech Stack
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {activeProjectModal.tech.map((t) => (
                        <span
                          key={t}
                          className="ed-mono text-[11px] px-3 py-1 rounded-full bg-[#B9D8F2]/12 border border-[#B9D8F2]/25 text-[#E3EFFB]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Action Footer */}
                <div className="pt-4 border-t border-[#E3EFFB]/12 flex flex-wrap items-center gap-2.5">
                  {(activeProjectModal._demoUrl || (activeProjectModal.link && /^https?:/.test(activeProjectModal.link))) && (
                    <button
                      type="button"
                      onClick={() => openProjectDemo(activeProjectModal)}
                      className="ed-btn-primary cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Launch Live Demo</span>
                    </button>
                  )}

                  {activeProjectModal.link && /^https?:/.test(activeProjectModal.link) && (
                    <a
                      href={activeProjectModal.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ed-btn-secondary no-underline"
                    >
                      <span>Live Site</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}

                  {activeProjectModal.github && (
                    <a
                      href={activeProjectModal.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ed-btn-secondary no-underline"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Source / Code</span>
                    </a>
                  )}

                  <button
                    type="button"
                    onClick={() => setActiveProjectModal(null)}
                    className="ml-auto px-4 py-2 rounded-full border border-[#E3EFFB]/18 text-xs ed-mono uppercase tracking-wider text-[#E3EFFB]/70 hover:text-white hover:border-[#E3EFFB]/40 bg-transparent cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Shared Interactive Lightbox for Logos & Thumbnail Vault */}
      <EditorialLightbox
        items={lightboxState?.items || []}
        currentIndex={lightboxState?.index ?? -1}
        onChangeIndex={(nextIdx) =>
          setLightboxState((prev) => (prev ? { ...prev, index: nextIdx } : null))
        }
        onClose={() => setLightboxState(null)}
        footerActions={
          lightboxState?.items?.[lightboxState.index]?.src ? (
            <a
              href={lightboxState.items[lightboxState.index].src}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[11px] ed-mono font-bold uppercase tracking-wider no-underline transition-all"
              style={{
                backgroundColor: 'var(--ed-ice-soft, #E3EFFB)',
                color: 'var(--ed-navy-deep, #070B16)',
              }}
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Open Full</span>
            </a>
          ) : null
        }
      />

      {/* Fullscreen Live Demo Iframe Modal */}
      {modalDemo && (
        <div
          className="ed-demo-modal"
          role="dialog"
          aria-modal="true"
          aria-label={`${modalDemo.title} live demo`}
        >
          <div className="ed-demo-modal-bar">
            <div className="flex items-center gap-3 min-w-0">
              <span className="ed-mono text-[10px] uppercase tracking-[0.2em] text-[#B9D8F2] hidden sm:inline">
                {modalDemo.index}
              </span>
              <span className="h-3.5 w-px bg-[#E3EFFB]/20 hidden sm:inline" />
              <div className="min-w-0">
                <h4 className="ed-serif text-lg text-[#E3EFFB] leading-none truncate">
                  {modalDemo.title}
                </h4>
                <p className="ed-mono text-[10px] text-[#B9D8F2]/70 truncate mt-1">
                  {modalDemo.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <a
                href={modalDemo.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="ed-modal-action"
              >
                <Layers size={13} />
                <span className="hidden sm:inline">Open Tab</span>
              </a>

              {modalDemo.externalUrl && (
                <a
                  href={modalDemo.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ed-modal-action"
                >
                  <ExternalLink size={13} />
                  <span className="hidden sm:inline">Live / Code</span>
                </a>
              )}

              <button
                type="button"
                onClick={() => setModalDemo(null)}
                aria-label="Close live demo"
                className="ed-modal-close cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          <div className="flex-1 w-full bg-[#070B15] relative">
            <iframe
              src={modalDemo.demoUrl}
              title={modalDemo.subtitle || modalDemo.title}
              className="w-full h-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
            />
          </div>
        </div>
      )}
    </section>
  );
}

function ProjectCard({ project, onClick }) {
  const [imgFailed, setImgFailed] = useState(false);
  const showPoster = project._usePoster || !project._thumb || imgFailed;

  return (
    <button
      type="button"
      onClick={onClick}
      {...spotlightTiltProps(4)}
      className="ed-proj-card ed-spotlight-card group text-left cursor-pointer"
      aria-label={`View details for ${project.title}`}
    >
      {/* 16:9 Thumbnail / Bespoke Poster */}
      <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl bg-[#050914] border border-white/15">
        {showPoster ? (
          <ShowcaseCoverVisual demo={project._demoObj || project} />
        ) : (
          <img
            src={project._thumb}
            alt={project.title}
            loading="lazy"
            decoding="async"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover saturate-110 transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#050914]/65 to-transparent pointer-events-none" />
        <span className="ed-proj-status">
          {project.status || 'PRODUCTION'}
        </span>
      </div>

      {/* Card Body */}
      <div className="flex flex-col flex-1 pt-4">
        <div className="ed-mono text-[10px] uppercase tracking-[0.16em] text-[#B9D8F2]/80 truncate">
          {project.tag || project._category}
        </div>

        <h3 className="ed-serif text-[1.35rem] leading-snug font-bold text-[#E3EFFB] mt-1 group-hover:text-white transition-colors">
          {project.title}
        </h3>

        <p className="mt-2 text-[13px] text-[#E3EFFB]/72 leading-relaxed line-clamp-2">
          {project.desc}
        </p>

        {/* Tech Chips */}
        {project.tech?.length > 0 && (
          <div className="mt-3.5 flex flex-wrap gap-1.5">
            {project.tech.slice(0, 3).map((t) => (
              <span
                key={t}
                className="ed-mono text-[10px] px-2.5 py-0.5 rounded-full bg-[#B9D8F2]/10 text-[#B9D8F2] border border-[#B9D8F2]/16"
              >
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Bottom CTA Line */}
        <div className="mt-auto pt-4 flex items-center justify-between border-t border-[#E3EFFB]/10 text-[12px] font-semibold text-[#E3EFFB]/88 group-hover:text-[#B9D8F2] transition-colors">
          <span>View Details</span>
          <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </div>
      </div>
    </button>
  );
}

export default WorkShowcase;
