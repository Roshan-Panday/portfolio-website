import React, { useEffect, useRef, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles } from 'lucide-react';
import { usePortfolioStore } from './store/usePortfolioStore';
import { useThemeStore } from './store/useThemeStore';
import { applyTheme } from './utils/applyTheme';

import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { Navbar } from './components/Navbar';
import { CorePortfolioRoute } from './routes/CorePortfolioRoute';
import { StudioRoute } from './routes/StudioRoute';
import { WorkShowcaseRoute } from './routes/WorkShowcaseRoute';
import { PlaygroundRoute } from './routes/PlaygroundRoute';
import { DynamicPageRenderer } from './components/DynamicPageRenderer';
import { AuraConcierge } from './components/AuraConcierge';
import { OrderBookingModal } from './redesign/components/OrderBookingModal';
import { CmsAdminModal } from './components/CmsAdminModal';
import { DocumentGeneratorModal } from './components/DocumentGeneratorModal';
import { ExitIntentModal } from './components/ExitIntentModal';
import { Footer } from './components/Footer';
import { ExperienceModeSelector } from './components/ExperienceModeSelector';
import { VisitorOnboarding } from './components/VisitorOnboarding';
import { ModeBackground } from './components/ModeBackground';
import { EditorialNavbar } from './redesign/components/EditorialNavbar';
import { EditorialPreloader } from './redesign/components/EditorialPreloader';
import { ThemePaletteProvider } from './redesign/components/ThemePaletteProvider';
import { AmbientMotionLayer } from './redesign/components/AmbientMotionLayer';
import './redesign/styles/editorial.css';

gsap.registerPlugin(ScrollTrigger);

const VIEW_MODE_KEY = 'rp_core_view_mode';

export default function App() {
  const { data, toggleRecruiterMode } = usePortfolioStore();
  const { mode } = useThemeStore();

  const [viewMode, setViewMode] = useState(() => {
    try {
      return sessionStorage.getItem(VIEW_MODE_KEY) || 'editorial';
    } catch {
      return 'editorial';
    }
  });

  const isEditorial = viewMode === 'editorial';

  const handleSetViewMode = (nextMode) => {
    setViewMode(nextMode);
    try {
      sessionStorage.setItem(VIEW_MODE_KEY, nextMode);
    } catch {
      // ignore storage errors
    }
    if (window.lenis && typeof window.lenis.scrollTo === 'function') {
      window.lenis.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  // Apply legacy theme only when Classic Modes are active
  useEffect(() => {
    if (!isEditorial) {
      applyTheme(mode);
      document.documentElement.classList.remove('editorial-view-active');
      document.body.classList.remove('editorial-view-active');
    } else {
      document.documentElement.classList.add('editorial-view-active');
      document.body.classList.add('editorial-view-active');
    }
    return () => {
      document.documentElement.classList.remove('editorial-view-active');
      document.body.classList.remove('editorial-view-active');
    };
  }, [mode, isEditorial]);

  // Lenis smooth scrolling — NO section snapping
  useEffect(() => {
    if (window.innerWidth >= 768) {
      const lenis = new Lenis({
        duration: 1.1,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        smoothTouch: false,
        prevent: (node) => node.classList.contains('no-lenis'),
      });

      window.lenis = lenis;
      lenis.on('scroll', ScrollTrigger.update);

      const raf = (time) => { lenis.raf(time * 1000); };
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      return () => {
        gsap.ticker.remove(raf);
        lenis.destroy();
        delete window.lenis;
      };
    }
  }, []);

  // Check URL params for ?mode=recruiter
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('mode') === 'recruiter') {
      toggleRecruiterMode(true);
    }
  }, []);

  return (
    <ThemePaletteProvider enabled={isEditorial}>
      <Router>
        <div
          className={
            isEditorial
              ? 'editorial-root relative min-h-screen bg-[var(--ed-navy,#070B16)] text-[var(--ed-ice-soft,#E3EFFB)]'
              : 'relative min-h-screen bg-[var(--bg,#020209)] text-[var(--text,#f0f0ff)] selection:bg-[var(--accent,#00d4ff)]/30 selection:text-white transition-colors duration-500'
          }
        >
          {isEditorial ? (
            <>
              <AmbientMotionLayer />
              <EditorialPreloader />
              <EditorialNavbar
                name={data?.profile?.name || 'Roshan Panday'}
                onSwitchToClassic={() => handleSetViewMode('classic')}
                onEnsureEditorial={() => handleSetViewMode('editorial')}
              />
            </>
          ) : (
          <>
            {/* Animated Mode Background — stars, particles, matrix, hex grid, etc. */}
            <ModeBackground />

            {/* Custom Animated Cursor */}
            <CustomCursor />

            {/* Preloader Simulation */}
            <Preloader />

            {/* Navigation Bar */}
            <Navbar />
          </>
        )}

        {/* Main Route Content with Cinematic Route Transition */}
        <main id="smooth-content" className="relative z-[2]">
          <AnimatedRoutes
            isEditorial={isEditorial}
            viewMode={viewMode}
            handleSetViewMode={handleSetViewMode}
          />
        </main>

        {/* Single Floating AI Assistant Concierge */}
        <AuraConcierge variant={isEditorial ? 'editorial' : 'classic'} />

        {/* Unified Order Booking Modal (WhatsApp + Email) */}
        <OrderBookingModal />

        {/* Secret CMS Admin Modal */}
        <CmsAdminModal />

        {/* Document Generator Utility Modal */}
        <DocumentGeneratorModal />

        {/* Exit Intent Strategy Offer Modal */}
        <ExitIntentModal />

        {!isEditorial && (
          <>
            {/* Footer */}
            <Footer />

            {/* Dynamic Experience Theme Mode Selector */}
            <ExperienceModeSelector />

            {/* Cinematic Visitor Onboarding — first-visit experience picker */}
            <VisitorOnboarding />

            {/* Instant return to Editorial view from any route */}
            <button
              type="button"
              onClick={() => handleSetViewMode('editorial')}
              className="fixed bottom-5 left-24 z-[9992] inline-flex items-center gap-2 rounded-full border border-[#B9D8F2]/35 bg-[#0B101E]/90 px-4 py-2.5 text-[11px] font-mono uppercase tracking-wider text-[#E3EFFB] backdrop-blur-md shadow-xl hover:bg-[#131B31] hover:border-[#B9D8F2]/65 transition-all cursor-pointer"
              title="Back to Editorial portfolio view"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#B9D8F2]" />
              Back to Editorial
            </button>
          </>
        )}
      </div>
    </Router>
    </ThemePaletteProvider>
  );
}

function AnimatedRoutes({ isEditorial, viewMode, handleSetViewMode }) {
  const location = useLocation();
  const prevPathRef = useRef(location.pathname);

  useEffect(() => {
    if (prevPathRef.current !== location.pathname) {
      prevPathRef.current = location.pathname;
      if (window.lenis && typeof window.lenis.scrollTo === 'function') {
        window.lenis.start?.();
        window.lenis.scrollTo(0, { duration: 0.45 });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [location.pathname]);

  return (
    <>
      {isEditorial && (
        <div
          key={`wipe-${location.pathname}`}
          className="ed-route-wipe-bar"
          aria-hidden="true"
        />
      )}
      <div key={location.pathname} className="ed-route-stage">
        <Routes location={location}>
          <Route
            path="/studio"
            element={
              <StudioRoute
                isEditorial={isEditorial}
                onSwitchToClassic={() => handleSetViewMode('classic')}
                onSwitchToEditorial={() => handleSetViewMode('editorial')}
              />
            }
          />
          <Route
            path="/work"
            element={
              <WorkShowcaseRoute
                isEditorial={isEditorial}
                onSwitchToClassic={() => handleSetViewMode('classic')}
                onSwitchToEditorial={() => handleSetViewMode('editorial')}
              />
            }
          />
          <Route path="/showcase" element={<Navigate to="/work" replace />} />
          <Route
            path="/playground"
            element={
              <PlaygroundRoute
                isEditorial={isEditorial}
                onSwitchToClassic={() => handleSetViewMode('classic')}
                onSwitchToEditorial={() => handleSetViewMode('editorial')}
              />
            }
          />
          <Route path="/p/:slug" element={<DynamicPageRenderer />} />
          <Route
            path="*"
            element={
              <CorePortfolioRoute
                viewMode={viewMode}
                onSetViewMode={handleSetViewMode}
              />
            }
          />
        </Routes>
      </div>
    </>
  );
}
