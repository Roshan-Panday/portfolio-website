import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  FileText,
  Layers,
  Menu,
  Palette,
  UserCheck,
  X,
} from 'lucide-react';
import { usePortfolioStore } from '../../store/usePortfolioStore';
import { useEditorialTheme } from './ThemePaletteProvider';
import { subscribeMobileScroll } from '../utils/motionEffects';

export function EditorialNavbar({
  name = 'Roshan Panday',
  onSwitchToClassic,
  onEnsureEditorial,
}) {
  const { recruiterMode, toggleRecruiterMode, toggleDocGenModal } = usePortfolioStore();
  const { themeId, activeTheme, themes, setThemeId } = useEditorialTheme();
  const [scrolled, setScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const themeMenuRef = useRef(null);
  const navInnerRef = useRef(null);
  const mobileProgressRailRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  const pathname = location.pathname || '/';
  const isHome = pathname === '/' || pathname === '';

  useEffect(() => {
    let rafId = null;
    const mobileMq = window.matchMedia?.('(max-width: 767px)');

    const updateDesktopScrollState = (currentY) => {
      if (mobileMq?.matches) {
        rafId = null;
        return;
      }
      const y = typeof currentY === 'number' ? currentY : window.scrollY || 0;
      setScrolled(y > 32);
      const docHeight =
        Math.max(
          document.documentElement.scrollHeight,
          document.body.scrollHeight
        ) - window.innerHeight;
      const ratio = docHeight > 0 ? Math.min(1, Math.max(0, y / docHeight)) : 0;
      setScrollProgress(ratio);
      rafId = null;
    };

    const scheduleUpdate = (y) => {
      if (mobileMq?.matches) return;
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => updateDesktopScrollState(y));
    };

    const onNativeScroll = () => scheduleUpdate(window.scrollY);
    const onLenisScroll = (e) => scheduleUpdate(e?.scroll ?? window.scrollY);

    if (!mobileMq?.matches) {
      updateDesktopScrollState(window.scrollY);
    }
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('resize', onNativeScroll, { passive: true });

    let lenisAttached = false;
    const tryAttachLenis = () => {
      if (window.lenis && typeof window.lenis.on === 'function' && !lenisAttached) {
        window.lenis.on('scroll', onLenisScroll);
        lenisAttached = true;
      }
    };
    tryAttachLenis();
    const poll = setInterval(tryAttachLenis, 350);

    // Mobile-only (< 768px): zero React re-renders per scroll frame
    const unsubMobile = subscribeMobileScroll(({ y, progress }) => {
      if (navInnerRef.current) {
        navInnerRef.current.classList.toggle('is-scrolled', y > 24);
      }
      if (mobileProgressRailRef.current) {
        mobileProgressRailRef.current.style.setProperty('--ed-nav-progress', progress.toFixed(4));
      }
    });

    const onMqChange = (e) => {
      if (!e.matches) {
        updateDesktopScrollState(window.scrollY);
      }
    };
    if (mobileMq?.addEventListener) mobileMq.addEventListener('change', onMqChange);
    else mobileMq?.addListener?.(onMqChange);

    return () => {
      unsubMobile();
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('resize', onNativeScroll);
      clearInterval(poll);
      if (mobileMq?.removeEventListener) mobileMq.removeEventListener('change', onMqChange);
      else mobileMq?.removeListener?.(onMqChange);
      if (lenisAttached && window.lenis && typeof window.lenis.off === 'function') {
        window.lenis.off('scroll', onLenisScroll);
      }
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [pathname]);

  useEffect(() => {
    const syncNavHeight = () => {
      const target = navInnerRef.current;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (rect && rect.bottom > 0) {
        document.documentElement.style.setProperty(
          '--editorial-nav-h',
          `${Math.ceil(rect.bottom)}px`
        );
      }
    };

    syncNavHeight();
    const ro =
      typeof ResizeObserver !== 'undefined' && navInnerRef.current
        ? new ResizeObserver(syncNavHeight)
        : null;
    if (ro && navInnerRef.current) ro.observe(navInnerRef.current);
    window.addEventListener('resize', syncNavHeight, { passive: true });
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', syncNavHeight);
    };
  }, [pathname]);

  useEffect(() => {
    setMobileMenuOpen(false);
    setThemeMenuOpen(false);
  }, [pathname]);

  // Close theme dropdown on outside click or Escape
  useEffect(() => {
    if (!themeMenuOpen) return undefined;
    const onDocClick = (e) => {
      if (themeMenuRef.current && !themeMenuRef.current.contains(e.target)) {
        setThemeMenuOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setThemeMenuOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [themeMenuOpen]);

  const scrollToTop = () => {
    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(0, { duration: 0.9 });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const scrollToSection = (sectionId) => {
    setMobileMenuOpen(false);
    setThemeMenuOpen(false);
    if (!isHome) {
      onEnsureEditorial?.();
      navigate('/');
      setTimeout(() => {
        const target = document.getElementById(sectionId);
        if (target) {
          if (window.lenis && typeof window.lenis.scrollTo === 'function') {
            window.lenis.scrollTo(target, { offset: -18, duration: 1.0 });
          } else {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
      }, 180);
      return;
    }

    const el = document.getElementById(sectionId);
    if (!el) return;
    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(el, { offset: -18, duration: 1.0 });
    } else {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleGoHome = (e) => {
    e?.preventDefault?.();
    setMobileMenuOpen(false);
    setThemeMenuOpen(false);
    onEnsureEditorial?.();
    if (isHome) {
      scrollToTop();
    } else {
      navigate('/');
      setTimeout(() => {
        if (window.lenis && typeof window.lenis.scrollTo === 'function') {
          window.lenis.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo({ top: 0, behavior: 'auto' });
        }
      }, 0);
    }
  };

  const navLinkClass = (active) => `ed-nav-link ${active ? 'is-active' : ''}`;

  return (
    <header className="ed-navbar" aria-label="Editorial navigation">
      <div ref={navInnerRef} className={`ed-navbar-inner ${scrolled ? 'is-scrolled' : ''}`}>
        {/* Brand Lockup — Glowing RP Monogram Pill + Stacked Name & Subtitle */}
        <Link
          to="/"
          onClick={handleGoHome}
          className="ed-brand-lockup no-underline shrink-0 group min-w-0"
          aria-label="Go to Editorial Home"
        >
          <span className="ed-rp-badge shrink-0" aria-hidden="true">
            <span className="ed-rp-badge-inner">RP</span>
          </span>
          <span className="flex flex-col leading-none text-left min-w-0">
            <span className="ed-serif text-[13.5px] sm:text-[15.5px] font-bold tracking-tight text-[var(--ed-ice-soft)] group-hover:text-white transition-colors whitespace-nowrap truncate max-w-[138px] sm:max-w-none">
              {name}
            </span>
            <span className="ed-mono text-[8px] sm:text-[9px] uppercase tracking-[0.2em] text-[var(--ed-ice)]/85 mt-0.5 whitespace-nowrap">
              System Architect
            </span>
          </span>
        </Link>

        {/* Desktop Links (>= 960px) */}
        <nav className="ed-nav-desktop" aria-label="Primary">
          <Link to="/" onClick={handleGoHome} className={`no-underline ${navLinkClass(isHome)}`}>
            Home
          </Link>
          <button
            type="button"
            onClick={() => scrollToSection('ed-about')}
            className="ed-nav-link bg-transparent border-0 p-0 cursor-pointer"
          >
            About
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('ed-journey')}
            className="ed-nav-link bg-transparent border-0 p-0 cursor-pointer"
          >
            Story
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('ed-services')}
            className="ed-nav-link bg-transparent border-0 p-0 cursor-pointer"
          >
            Services
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('editorial-work')}
            className="ed-nav-link bg-transparent border-0 p-0 cursor-pointer"
          >
            Work
          </button>
          <Link to="/work" className={`no-underline ${navLinkClass(pathname === '/work')}`}>
            Showcase
          </Link>
          <Link to="/playground" className={`no-underline ${navLinkClass(pathname === '/playground')}`}>
            Playground
          </Link>
          <Link to="/studio" className={`no-underline ${navLinkClass(pathname === '/studio')}`}>
            Studio
          </Link>
        </nav>

        {/* Right Cluster Utilities */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Sleek Compact Live Theme Switcher Pill (Visible on BOTH Desktop & Mobile) */}
          <div className="relative" ref={themeMenuRef}>
            <button
              type="button"
              onClick={() => setThemeMenuOpen((prev) => !prev)}
              className="ed-theme-pill cursor-pointer"
              aria-label={`Switch theme (current: ${activeTheme.name})`}
              aria-expanded={themeMenuOpen}
              title={`Theme: ${activeTheme.name}`}
            >
              <span
                className="ed-theme-dot"
                style={{
                  background: `linear-gradient(135deg, ${activeTheme.primary} 0%, ${activeTheme.secondary} 100%)`,
                  boxShadow: `0 0 10px ${activeTheme.secondary}90`,
                }}
                aria-hidden="true"
              />
              <span className="hidden xl:inline ed-mono text-[10px] uppercase tracking-[0.12em]">
                {activeTheme.shortName}
              </span>
              <Palette className="w-3.5 h-3.5 opacity-80" />
            </button>

            {/* Theme Palette Popover */}
            {themeMenuOpen && (
              <div
                className="ed-theme-popover"
                role="menu"
                aria-label="Choose live color theme"
              >
                <div className="px-2.5 py-1.5 flex items-center justify-between border-b border-white/10 mb-1.5">
                  <span className="ed-mono text-[9.5px] uppercase tracking-[0.18em] text-[var(--ed-ice)]">
                    Live Theme
                  </span>
                  <span className="ed-mono text-[9px] text-white/50">4 Palettes</span>
                </div>
                <div className="flex flex-col gap-1">
                  {themes.map((t) => {
                    const active = t.id === themeId;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        role="menuitemradio"
                        aria-checked={active}
                        onClick={() => {
                          setThemeId(t.id);
                          setThemeMenuOpen(false);
                        }}
                        className={`ed-theme-option ${active ? 'is-active' : ''}`}
                      >
                        <span
                          className="w-4 h-4 rounded-full shrink-0 border border-white/25"
                          style={{
                            background: `linear-gradient(135deg, ${t.primary} 0%, ${t.secondary} 100%)`,
                            boxShadow: active ? `0 0 12px ${t.secondary}` : 'none',
                          }}
                        />
                        <span className="flex-1 text-left min-w-0">
                          <span className="block text-xs font-semibold text-white leading-tight truncate">
                            {t.name}
                          </span>
                          <span className="block text-[10px] text-white/55 truncate">
                            {t.description}
                          </span>
                        </span>
                        {active && <Check className="w-3.5 h-3.5 text-[var(--ed-accent)] shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Desktop Utilities (>= 960px) */}
          <div className="ed-nav-desktop-utils">
            {/* Client / Recruiter Perspective Toggle */}
            <div
              className="ed-perspective-toggle"
              role="group"
              aria-label="Switch portfolio perspective"
            >
              <button
                type="button"
                onClick={() => toggleRecruiterMode(false)}
                className={`ed-perspective-btn ${!recruiterMode ? 'is-active-client' : ''}`}
                aria-pressed={!recruiterMode}
              >
                Client
              </button>
              <button
                type="button"
                onClick={() => toggleRecruiterMode(true)}
                className={`ed-perspective-btn ${recruiterMode ? 'is-active-recruiter' : ''}`}
                aria-pressed={recruiterMode}
              >
                <UserCheck className="w-3 h-3" />
                Recruiter
              </button>
            </div>

            {/* Resume / Doc Generator Quick Action */}
            <button
              type="button"
              onClick={() => toggleDocGenModal(true)}
              className="ed-nav-icon-btn cursor-pointer"
              title="Resume & Document Generator"
              aria-label="Open Resume and Document Generator"
            >
              <FileText className="w-3.5 h-3.5" />
            </button>

            {/* Subtle Classic Modes Toggle */}
            {typeof onSwitchToClassic === 'function' && (
              <button
                type="button"
                onClick={onSwitchToClassic}
                className="ed-classic-pill cursor-pointer"
                title="Switch to Classic Modes"
              >
                <Layers className="w-3.5 h-3.5 text-[var(--ed-ice)]" />
                <span>Classic</span>
              </button>
            )}
          </div>

          {/* Mobile Hamburger Trigger (< 960px) */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="ed-nav-mobile-trigger cursor-pointer"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        {/* Sleek Scroll Progress Bar along bottom edge of navbar (desktop >= 768px) */}
        <div className="ed-scroll-progress-track" aria-hidden="true">
          <div
            className="ed-scroll-progress-fill"
            style={{ transform: `scaleX(${scrollProgress})` }}
          />
        </div>

        {/* Mobile-only clipped 2px theme-gradient progress rail (< 768px) */}
        <div className="ed-mobile-nav-progress-clip" aria-hidden="true">
          <div ref={mobileProgressRailRef} className="ed-mobile-nav-progress-rail" />
        </div>
      </div>

      {/* Mobile Drawer (< 960px) */}
      {mobileMenuOpen && (
        <div className="pointer-events-auto ed-nav-mobile-drawer mt-2.5 mx-auto max-w-[1360px] rounded-2xl border border-white/15 bg-[var(--ed-navy)]/95 backdrop-blur-2xl p-4 shadow-2xl max-h-[82dvh] overflow-y-auto no-lenis">
          <div className="flex flex-col gap-1 text-sm text-[var(--ed-ice-soft)]/90">
            <Link
              to="/"
              onClick={handleGoHome}
              className={`py-2.5 px-3 rounded-xl flex items-center justify-between no-underline hover:bg-white/5 ${
                isHome ? 'text-[var(--ed-ice)] font-semibold bg-white/10' : ''
              }`}
            >
              <span>Home</span>
              <ArrowUpRight className="w-4 h-4 opacity-70" />
            </Link>
            <button
              type="button"
              onClick={() => scrollToSection('ed-about')}
              className="py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[var(--ed-ice-soft)]/85 hover:text-white hover:bg-white/5 bg-transparent border-0 cursor-pointer"
            >
              <span>About</span>
              <ArrowUpRight className="w-4 h-4 opacity-60" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ed-journey')}
              className="py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[var(--ed-ice-soft)]/85 hover:text-white hover:bg-white/5 bg-transparent border-0 cursor-pointer"
            >
              <span>Story Timeline</span>
              <ArrowUpRight className="w-4 h-4 opacity-60" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ed-services')}
              className="py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[var(--ed-ice-soft)]/85 hover:text-white hover:bg-white/5 bg-transparent border-0 cursor-pointer"
            >
              <span>Services &amp; Bill</span>
              <ArrowUpRight className="w-4 h-4 opacity-60" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('editorial-work')}
              className="py-2.5 px-3 rounded-xl flex items-center justify-between text-left text-[var(--ed-ice-soft)]/85 hover:text-white hover:bg-white/5 bg-transparent border-0 cursor-pointer"
            >
              <span>Work &amp; Vault</span>
              <ArrowUpRight className="w-4 h-4 opacity-60" />
            </button>
            <Link
              to="/studio"
              onClick={() => setMobileMenuOpen(false)}
              className={`py-2.5 px-3 rounded-xl flex items-center justify-between no-underline hover:bg-white/5 ${
                pathname === '/studio' ? 'text-[var(--ed-ice)] font-semibold bg-white/10' : ''
              }`}
            >
              <span>Studio Gallery</span>
              <ArrowUpRight className="w-4 h-4 opacity-70" />
            </Link>
            <Link
              to="/work"
              onClick={() => setMobileMenuOpen(false)}
              className={`py-2.5 px-3 rounded-xl flex items-center justify-between no-underline hover:bg-white/5 ${
                pathname === '/work' ? 'text-[var(--ed-ice)] font-semibold bg-white/10' : ''
              }`}
            >
              <span>Showcase</span>
              <ArrowUpRight className="w-4 h-4 opacity-70" />
            </Link>
            <Link
              to="/playground"
              onClick={() => setMobileMenuOpen(false)}
              className={`py-2.5 px-3 rounded-xl flex items-center justify-between no-underline hover:bg-white/5 ${
                pathname === '/playground' ? 'text-[var(--ed-ice)] font-semibold bg-white/10' : ''
              }`}
            >
              <span>Playground</span>
              <ArrowUpRight className="w-4 h-4 opacity-70" />
            </Link>

            <div className="h-px bg-white/10 my-2" />

            {/* Mobile Theme Switcher */}
            <div className="px-1 py-1">
              <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ed-ice)]/80 mb-2 flex items-center gap-1.5">
                <Palette className="w-3 h-3" />
                Live Theme Palette
              </div>
              <div className="grid grid-cols-2 gap-2">
                {themes.map((t) => {
                  const active = t.id === themeId;
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setThemeId(t.id)}
                      className={`py-2.5 px-3 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-all cursor-pointer ${
                        active
                          ? 'bg-white/14 border-white/45 text-white shadow-md'
                          : 'bg-white/5 border-white/10 text-white/75'
                      }`}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-full shrink-0 border border-white/30"
                        style={{
                          background: `linear-gradient(135deg, ${t.primary} 0%, ${t.secondary} 100%)`,
                        }}
                      />
                      <span className="truncate">{t.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="h-px bg-white/10 my-2" />

            {/* Mobile Client / Recruiter Toggle */}
            <div className="px-1 py-1">
              <div className="ed-mono text-[10px] uppercase tracking-[0.18em] text-[var(--ed-ice)]/75 mb-2">
                Perspective
              </div>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => toggleRecruiterMode(false)}
                  className={`py-2.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    !recruiterMode
                      ? 'bg-white/16 border-white/45 text-white'
                      : 'bg-white/5 border-white/10 text-white/70'
                  }`}
                >
                  Client View
                </button>
                <button
                  type="button"
                  onClick={() => toggleRecruiterMode(true)}
                  className={`py-2.5 rounded-xl text-xs font-semibold border inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    recruiterMode
                      ? 'bg-pink-500/20 border-pink-400/60 text-pink-100'
                      : 'bg-white/5 border-white/10 text-white/70'
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  Recruiter
                </button>
              </div>
            </div>

            {/* Mobile Quick Utility Buttons */}
            <div className="grid grid-cols-2 gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  toggleDocGenModal(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/5 px-3 py-2.5 text-xs ed-mono uppercase tracking-wider text-[var(--ed-ice-soft)] cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-[var(--ed-ice)]" />
                Resume / Docs
              </button>

              {typeof onSwitchToClassic === 'function' && (
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSwitchToClassic();
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-3 py-2.5 text-xs ed-mono uppercase tracking-wider text-[var(--ed-ice-soft)] cursor-pointer"
                >
                  <Layers className="w-3.5 h-3.5 text-[var(--ed-ice)]" />
                  Classic Modes
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

export default EditorialNavbar;
